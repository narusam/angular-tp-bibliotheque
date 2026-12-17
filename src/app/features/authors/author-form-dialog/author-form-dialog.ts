import { Component, inject } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatButtonModule } from '@angular/material/button';
import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { Author, AuthorDraft } from '../../../core/models';
import { errorMessage } from '../../../shared/forms/form-errors';
import { LibraryValidators } from '../../../shared/forms/library-validators';

export interface AuthorFormDialogData {
  /** Absent pour une création. */
  author?: Author;
}

const NATIONALITIES = ['Française', 'Britannique', 'Américaine', 'Belge', 'Suisse', 'Canadienne'];

/**
 * Formulaire d'auteur dans une **boîte de dialogue** (MatDialog).
 *
 * Le dialogue ne fait AUCUN appel HTTP : il renvoie juste les données saisies avec
 * `dialogRef.close(draft)`. C'est l'appelant qui décide quoi en faire (créer ou modifier).
 * Le composant reste simple et réutilisable.
 */
@Component({
  selector: 'app-author-form-dialog',
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatAutocompleteModule,
    MatButtonModule,
  ],
  template: `
    <h2 mat-dialog-title>{{ data.author ? "Modifier l'auteur" : 'Nouvel auteur' }}</h2>

    <form [formGroup]="form" (ngSubmit)="submit()">
      <mat-dialog-content class="content">
        <mat-form-field>
          <mat-label>Prénom</mat-label>
          <input matInput formControlName="firstName" cdkFocusInitial />
          <mat-error>{{ errorMessage(form.controls.firstName) }}</mat-error>
        </mat-form-field>

        <mat-form-field>
          <mat-label>Nom</mat-label>
          <input matInput formControlName="lastName" />
          <mat-error>{{ errorMessage(form.controls.lastName) }}</mat-error>
        </mat-form-field>

        <mat-form-field>
          <mat-label>Nationalité</mat-label>
          <!-- Autocomplete : des suggestions, mais une saisie libre reste possible. -->
          <input matInput formControlName="nationality" [matAutocomplete]="auto" />
          <mat-autocomplete #auto="matAutocomplete">
            @for (n of nationalities; track n) {
              <mat-option [value]="n">{{ n }}</mat-option>
            }
          </mat-autocomplete>
          <mat-error>{{ errorMessage(form.controls.nationality) }}</mat-error>
        </mat-form-field>

        <mat-form-field>
          <mat-label>Année de naissance</mat-label>
          <input matInput type="number" formControlName="birthYear" />
          <mat-error>{{ errorMessage(form.controls.birthYear) }}</mat-error>
        </mat-form-field>
      </mat-dialog-content>

      <mat-dialog-actions align="end">
        <button mat-button type="button" mat-dialog-close>Annuler</button>
        <button mat-flat-button type="submit">Enregistrer</button>
      </mat-dialog-actions>
    </form>
  `,
  styles: `
    .content {
      display: grid;
      gap: 0.25rem;
      min-width: min(420px, 80vw);
    }
  `,
})
export class AuthorFormDialog {
  protected readonly data = inject<AuthorFormDialogData>(MAT_DIALOG_DATA);
  // Le type générique indique ce que le dialogue renvoie à la fermeture.
  private readonly dialogRef = inject<MatDialogRef<AuthorFormDialog, AuthorDraft>>(MatDialogRef);
  private readonly fb = inject(NonNullableFormBuilder);

  protected readonly nationalities = NATIONALITIES;
  protected readonly errorMessage = errorMessage;

  // Ici pas besoin d'ngOnInit : MAT_DIALOG_DATA est disponible dès la construction,
  // on initialise donc le formulaire directement avec les valeurs de l'auteur.
  protected readonly form = this.fb.group({
    firstName: [this.data.author?.firstName ?? '', [Validators.required, Validators.maxLength(50)]],
    lastName: [this.data.author?.lastName ?? '', [Validators.required, Validators.maxLength(50)]],
    nationality: [this.data.author?.nationality ?? 'Française', Validators.required],
    birthYear: this.fb.control<number | null>(this.data.author?.birthYear ?? null, [
      Validators.required,
      Validators.min(1000),
      LibraryValidators.notInFuture(),
    ]),
  });

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const value = this.form.getRawValue();
    this.dialogRef.close({ ...value, birthYear: value.birthYear! });
  }
}

/** Raccourci typé pour ouvrir ce dialogue (le type de retour est AuthorDraft | undefined). */
export function openAuthorDialog(dialog: MatDialog, data: AuthorFormDialogData) {
  return dialog.open<AuthorFormDialog, AuthorFormDialogData, AuthorDraft>(AuthorFormDialog, {
    data,
    width: '480px',
  });
}
