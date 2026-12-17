import { Component, computed, inject, input, OnInit, signal } from '@angular/core';
import {
  FormArray,
  FormControl,
  FormGroup,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatRadioModule } from '@angular/material/radio';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Router, RouterLink } from '@angular/router';
import { MemberService } from '../../../core/api/member.service';
import { HasUnsavedChanges } from '../../../core/guards/unsaved-changes.guard';
import {
  EmergencyContact,
  Member,
  MemberDraft,
  MEMBERSHIP_LABELS,
  MembershipType,
  toIsoDate,
} from '../../../core/models';
import { NotificationService } from '../../../core/services/notification.service';
import { PageHeader } from '../../../shared/components/page-header/page-header';
import { errorMessage } from '../../../shared/forms/form-errors';

/** Téléphone français : 10 chiffres commençant par 0, espaces facultatifs. */
const PHONE_PATTERN = /^0[1-9](\s?\d{2}){4}$/;

/**
 * Type explicite d'une ligne du FormArray. L'écrire aide à comprendre la structure :
 * un FormGroup dont chaque champ est un FormControl<string>.
 */
type ContactForm = FormGroup<{
  name: FormControl<string>;
  phone: FormControl<string>;
}>;

/**
 * Formulaire membre (création / modification).
 *
 * Nouveautés par rapport au formulaire livre :
 * - `FormArray` : une liste de sous-formulaires qu'on ajoute / supprime dynamiquement ;
 * - datepicker Material (le contrôle contient un objet `Date`, converti en ISO à l'envoi) ;
 * - boutons radio et interrupteur (slide toggle).
 */
@Component({
  selector: 'app-member-form',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatFormFieldModule,
    MatInputModule,
    MatDatepickerModule,
    MatRadioModule,
    MatSlideToggleModule,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
    PageHeader,
  ],
  templateUrl: './member-form.html',
  styleUrl: './member-form.scss',
})
export class MemberForm implements OnInit, HasUnsavedChanges {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly memberService = inject(MemberService);
  private readonly notifications = inject(NotificationService);
  private readonly router = inject(Router);

  /** Fourni par le resolver en modification, undefined en création. */
  readonly member = input<Member>();

  protected readonly isEdit = computed(() => this.member() !== undefined);
  protected readonly saving = signal(false);
  protected readonly today = new Date();
  protected readonly membershipTypes = Object.entries(MEMBERSHIP_LABELS) as [
    MembershipType,
    string,
  ][];
  protected readonly errorMessage = errorMessage;

  protected readonly form = this.fb.group({
    firstName: ['', [Validators.required, Validators.maxLength(50)]],
    lastName: ['', [Validators.required, Validators.maxLength(50)]],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', [Validators.required, Validators.pattern(PHONE_PATTERN)]],
    memberSince: this.fb.control<Date | null>(new Date(), Validators.required),
    membershipType: this.fb.control<MembershipType>('STANDARD'),
    active: true,
    // Tableau de sous-formulaires, vide au départ.
    emergencyContacts: this.fb.array<ContactForm>([]),
  });

  /** Raccourci pour le template. */
  protected get contacts(): FormArray<ContactForm> {
    return this.form.controls.emergencyContacts;
  }

  ngOnInit(): void {
    const member = this.member();
    if (member) {
      // Un FormArray doit avoir autant de lignes que de données AVANT le patchValue.
      member.emergencyContacts?.forEach(() => this.addContact());
      this.form.patchValue({
        ...member,
        memberSince: new Date(`${member.memberSince}T00:00:00`),
      });
      this.form.markAsPristine(); // addContact() a pu marquer le formulaire comme modifié
    }
  }

  hasUnsavedChanges(): boolean {
    return this.form.dirty && !this.saving();
  }

  protected addContact(contact?: EmergencyContact): void {
    this.contacts.push(
      this.fb.group({
        name: [contact?.name ?? '', Validators.required],
        phone: [contact?.phone ?? '', [Validators.required, Validators.pattern(PHONE_PATTERN)]],
      }),
    );
    this.form.markAsDirty();
  }

  protected removeContact(index: number): void {
    this.contacts.removeAt(index);
    this.form.markAsDirty();
  }

  protected save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const value = this.form.getRawValue();
    const draft: MemberDraft = {
      ...value,
      email: value.email.toLowerCase(),
      memberSince: toIsoDate(value.memberSince!), // Date → 'AAAA-MM-JJ' pour l'API
    };

    this.saving.set(true);
    const member = this.member();
    const request$ = member
      ? this.memberService.update(member.id, draft)
      : this.memberService.create(draft);

    request$.subscribe({
      next: () => {
        this.form.markAsPristine();
        this.notifications.success(member ? 'Membre modifié.' : 'Membre créé.');
        void this.router.navigate(['/members']);
      },
      error: () => this.saving.set(false),
    });
  }
}
