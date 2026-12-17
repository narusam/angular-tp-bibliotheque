import { Component, computed, inject, input, OnInit, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { Router, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { BookService } from '../../../core/api/book.service';
import { HasUnsavedChanges } from '../../../core/guards/unsaved-changes.guard';
import { Author, Book, BookDraft, Genre, GENRES } from '../../../core/models';
import { NotificationService } from '../../../core/services/notification.service';
import { PageHeader } from '../../../shared/components/page-header/page-header';
import { errorMessage } from '../../../shared/forms/form-errors';
import { LibraryValidators } from '../../../shared/forms/library-validators';
import { FullNamePipe } from '../../../shared/pipes/full-name.pipe';
import { GenreLabelPipe } from '../../../shared/pipes/genre-label.pipe';

/**
 * Formulaire de création ET de modification d'un livre (même composant, deux routes).
 *
 * - `/books/new`       → `book` est undefined → création (POST)
 * - `/books/:id/edit`  → `book` est fourni par le resolver → modification (PUT)
 *
 * Notions : formulaire réactif TYPÉ, validateurs synchrones / asynchrones / de groupe,
 * messages d'erreur, garde `canDeactivate` (interface HasUnsavedChanges).
 */
@Component({
  selector: 'app-book-form',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    PageHeader,
    GenreLabelPipe,
    FullNamePipe,
  ],
  templateUrl: './book-form.html',
  styleUrl: './book-form.scss',
})
export class BookForm implements OnInit, HasUnsavedChanges {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly bookService = inject(BookService);
  private readonly notifications = inject(NotificationService);
  private readonly router = inject(Router);

  /** Données des resolvers. `book` est optionnel : absent en création. */
  readonly book = input<Book>();
  readonly authors = input.required<Author[]>();

  protected readonly isEdit = computed(() => this.book() !== undefined);
  protected readonly genres = GENRES;
  protected readonly currentYear = new Date().getFullYear();
  protected readonly saving = signal(false);
  protected readonly errorMessage = errorMessage; // rend la fonction utilisable dans le template

  /**
   * Formulaire typé : TypeScript connaît le type de chaque champ.
   * `this.form.controls.title.value` est un `string`, `authorId` un `number | null`...
   * Une faute de frappe (`controls.titre`) est une erreur de COMPILATION.
   *
   * Syntaxe : nomDuChamp: [valeurInitiale, validateursSync, validateursAsync]
   */
  protected readonly form = this.fb.group(
    {
      title: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(120)]],
      isbn: [
        '',
        [Validators.required, LibraryValidators.isbn()],
        [
          LibraryValidators.uniqueValue(
            (isbn) => this.bookService.findByIsbn(isbn),
            () => this.book()?.id ?? null,
          ),
        ],
      ],
      authorId: this.fb.control<number | null>(null, Validators.required),
      genre: this.fb.control<Genre | null>(null, Validators.required),
      publicationYear: this.fb.control<number | null>(null, [
        Validators.required,
        Validators.min(1000),
        LibraryValidators.notInFuture(),
      ]),
      pages: this.fb.control<number | null>(null, [Validators.required, Validators.min(1)]),
      totalCopies: [1, [Validators.required, Validators.min(1), Validators.max(50)]],
      availableCopies: [1, [Validators.required, Validators.min(0)]],
      summary: ['', Validators.maxLength(500)],
    },
    // Validateur de GROUPE : compare deux champs entre eux.
    { validators: LibraryValidators.availableNotAboveTotal('availableCopies', 'totalCopies') },
  );

  /**
   * Application zoneless : le template ne voit un changement que s'il lit un signal.
   * Le statut d'un validateur asynchrone change « tout seul » (après la requête HTTP), on
   * le convertit donc en signal pour que le spinner apparaisse et disparaisse bien.
   */
  protected readonly isbnPending = toSignal(
    this.form.controls.isbn.statusChanges.pipe(map((status) => status === 'PENDING')),
    { initialValue: false },
  );

  /** Compteur de caractères du résumé, lui aussi en signal. */
  protected readonly summaryLength = toSignal(
    this.form.controls.summary.valueChanges.pipe(map((v) => v.length)),
    { initialValue: 0 },
  );

  ngOnInit(): void {
    // En modification, on pré-remplit le formulaire avec le livre résolu.
    const book = this.book();
    if (book) {
      // `patchValue` accepte un objet partiel et ignore les propriétés inconnues (id, author).
      this.form.patchValue(book);
    }
  }

  /** Utilisé par `unsavedChangesGuard`. */
  hasUnsavedChanges(): boolean {
    return this.form.dirty && !this.saving();
  }

  protected save(): void {
    if (this.form.invalid || this.form.pending) {
      // Affiche toutes les erreurs d'un coup (Material les montre sur les champs « touchés »).
      this.form.markAllAsTouched();
      return;
    }

    // `getRawValue()` renvoie toutes les valeurs typées (y compris des champs désactivés).
    const value = this.form.getRawValue();
    const draft: BookDraft = {
      ...value,
      // Les validateurs `required` garantissent que ces champs ne sont pas null : on le dit à
      // TypeScript avec l'opérateur `!` (assertion non-null). À utiliser avec parcimonie !
      authorId: value.authorId!,
      genre: value.genre!,
      publicationYear: value.publicationYear!,
      pages: value.pages!,
    };

    this.saving.set(true);
    const book = this.book();
    const request$ = book
      ? this.bookService.update(book.id, draft)
      : this.bookService.create(draft);

    request$.subscribe({
      next: (saved) => {
        this.form.markAsPristine(); // plus de modifications en attente → le guard laisse passer
        this.notifications.success(this.isEdit() ? 'Livre modifié.' : 'Livre ajouté.');
        void this.router.navigate(['/books', saved.id]);
      },
      // L'intercepteur affiche déjà l'erreur : on réactive juste le bouton.
      error: () => this.saving.set(false),
    });
  }
}
