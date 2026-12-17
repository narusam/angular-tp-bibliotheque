import { DatePipe } from '@angular/common';
import { Component, computed, inject, input, OnInit, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatStepperModule } from '@angular/material/stepper';
import { Router } from '@angular/router';
import { LoanService } from '../../../core/api/loan.service';
import { HasUnsavedChanges } from '../../../core/guards/unsaved-changes.guard';
import { Book, Member, toIsoDate } from '../../../core/models';
import { NotificationService } from '../../../core/services/notification.service';
import { PageHeader } from '../../../shared/components/page-header/page-header';
import { errorMessage } from '../../../shared/forms/form-errors';
import { LibraryValidators } from '../../../shared/forms/library-validators';
import { FullNamePipe } from '../../../shared/pipes/full-name.pipe';
import { LoanFormData } from '../loans.routes';

const DEFAULT_DURATION_DAYS = 21;
const MAX_DURATION_DAYS = 60;

/**
 * Validateur : la valeur doit être un OBJET choisi dans l'autocomplete, pas du texte tapé.
 * (Un champ autocomplete contient du texte pendant la frappe, puis l'objet sélectionné.)
 */
function selectedObject(control: AbstractControl): ValidationErrors | null {
  return control.value && typeof control.value === 'object' ? null : { notSelected: true };
}

/** Le membre choisi doit être actif. */
function activeMember(control: AbstractControl<Member | string | null>): ValidationErrors | null {
  const v = control.value;
  return v && typeof v === 'object' && !v.active ? { inactiveMember: true } : null;
}

/** Le livre choisi doit avoir un exemplaire disponible. */
function availableBook(control: AbstractControl<Book | string | null>): ValidationErrors | null {
  const v = control.value;
  return v && typeof v === 'object' && v.availableCopies < 1 ? { unavailable: true } : null;
}

function addDaysToDate(date: Date, days: number): Date {
  const copy = new Date(date);
  copy.setDate(copy.getDate() + days);
  return copy;
}

/**
 * Création d'un emprunt en 3 étapes avec `mat-stepper` (assistant / « wizard »).
 *
 * Chaque étape a son propre FormGroup : le stepper « linéaire » empêche de passer à
 * l'étape suivante tant que celle en cours est invalide.
 *
 * Paramètre optionnel `?bookId=5` (bouton « Prêter » de la fiche livre) : le livre est
 * alors pré-sélectionné.
 */
@Component({
  selector: 'app-loan-create',
  imports: [
    DatePipe,
    ReactiveFormsModule,
    MatStepperModule,
    MatFormFieldModule,
    MatInputModule,
    MatAutocompleteModule,
    MatDatepickerModule,
    MatButtonModule,
    MatIconModule,
    PageHeader,
    FullNamePipe,
  ],
  templateUrl: './loan-create.html',
  styleUrl: './loan-create.scss',
})
export class LoanCreate implements OnInit, HasUnsavedChanges {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly loanService = inject(LoanService);
  private readonly notifications = inject(NotificationService);
  private readonly router = inject(Router);

  /** Donnée du resolver (livres + membres chargés en parallèle avec forkJoin). */
  readonly data = input.required<LoanFormData>();
  /** Query param optionnel ?bookId=… */
  readonly bookId = input<string>();

  protected readonly errorMessage = errorMessage;
  protected readonly saving = signal(false);
  protected readonly today = new Date();

  // --- Étape 1 : membre -------------------------------------------------------------
  protected readonly memberStep = this.fb.group({
    member: this.fb.control<Member | string | null>(null, [
      Validators.required,
      selectedObject,
      activeMember,
    ]),
  });

  // --- Étape 2 : livre --------------------------------------------------------------
  protected readonly bookStep = this.fb.group({
    book: this.fb.control<Book | string | null>(null, [
      Validators.required,
      selectedObject,
      availableBook,
    ]),
  });

  // --- Étape 3 : dates (validateur de groupe : retour après emprunt) -----------------
  protected readonly datesStep = this.fb.group(
    {
      loanDate: this.fb.control<Date>(new Date(), Validators.required),
      dueDate: this.fb.control<Date>(
        addDaysToDate(new Date(), DEFAULT_DURATION_DAYS),
        Validators.required,
      ),
    },
    { validators: LibraryValidators.dateOrder('loanDate', 'dueDate') },
  );

  /**
   * Texte saisi dans les autocompletes, converti en signals pour filtrer les suggestions
   * avec `computed`. `valueChanges` émet une chaîne pendant la frappe, puis l'objet choisi.
   */
  private readonly memberInput = toSignal(this.memberStep.controls.member.valueChanges, {
    initialValue: null,
  });
  private readonly bookInput = toSignal(this.bookStep.controls.book.valueChanges, {
    initialValue: null,
  });
  private readonly loanDate = toSignal(this.datesStep.controls.loanDate.valueChanges, {
    initialValue: this.datesStep.controls.loanDate.value,
  });

  protected readonly memberOptions = computed(() => {
    const term = textOf(this.memberInput());
    return this.data().members.filter((m) =>
      `${m.firstName} ${m.lastName} ${m.email}`.toLowerCase().includes(term),
    );
  });

  protected readonly bookOptions = computed(() => {
    const term = textOf(this.bookInput());
    return this.data()
      .books.filter((b) => b.title.toLowerCase().includes(term))
      .slice(0, 30);
  });

  /** Date de retour maximale autorisée, recalculée quand la date d'emprunt change. */
  protected readonly maxDueDate = computed(() => addDaysToDate(this.loanDate(), MAX_DURATION_DAYS));

  /** Fonctions d'affichage de l'autocomplete : comment montrer l'objet choisi dans le champ. */
  protected displayMember = (m: Member | string | null): string =>
    m && typeof m === 'object' ? `${m.firstName} ${m.lastName}` : (m ?? '');
  protected displayBook = (b: Book | string | null): string =>
    b && typeof b === 'object' ? b.title : (b ?? '');

  ngOnInit(): void {
    const id = Number(this.bookId());
    const book = this.data().books.find((b) => b.id === id);
    if (book) {
      this.bookStep.controls.book.setValue(book);
    }
  }

  hasUnsavedChanges(): boolean {
    return !this.saving() && (this.memberStep.dirty || this.bookStep.dirty);
  }

  /** Accès typé aux objets choisis (pour le récapitulatif). */
  protected selectedMember(): Member | null {
    const v = this.memberStep.controls.member.value;
    return v && typeof v === 'object' ? v : null;
  }

  protected selectedBook(): Book | null {
    const v = this.bookStep.controls.book.value;
    return v && typeof v === 'object' ? v : null;
  }

  protected submit(): void {
    const member = this.selectedMember();
    const book = this.selectedBook();
    if (!member || !book || this.datesStep.invalid) {
      return;
    }
    const { loanDate, dueDate } = this.datesStep.getRawValue();

    this.saving.set(true);
    this.loanService
      .create(
        {
          bookId: book.id,
          memberId: member.id,
          loanDate: toIsoDate(loanDate),
          dueDate: toIsoDate(dueDate),
          returnDate: null,
          status: 'EN_COURS',
        },
        book.availableCopies,
      )
      .subscribe({
        next: () => {
          this.notifications.success(`« ${book.title} » prêté à ${member.firstName}.`);
          void this.router.navigate(['/loans']);
        },
        error: () => this.saving.set(false),
      });
  }
}

/** Texte de recherche à partir de la valeur du champ (chaîne pendant la frappe). */
function textOf(value: unknown): string {
  return typeof value === 'string' ? value.trim().toLowerCase() : '';
}
