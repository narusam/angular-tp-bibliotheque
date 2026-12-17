import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';

/** Données que l'appelant passe à la boîte de dialogue. */
export interface ConfirmDialogData {
  title: string;
  message: string;
  confirmLabel?: string;
  /** `true` pour un bouton rouge (suppression, perte de données...). */
  danger?: boolean;
}

/**
 * Boîte de confirmation générique, ouverte par `ConfirmService`.
 *
 * Communication avec un composant ouvert dans un MatDialog :
 * - ENTRÉE : `inject(MAT_DIALOG_DATA)` récupère l'objet `data` passé à `dialog.open()` ;
 * - SORTIE : `[mat-dialog-close]="valeur"` ferme le dialogue et transmet la valeur, que
 *   l'appelant récupère avec `dialogRef.afterClosed()`.
 */
@Component({
  selector: 'app-confirm-dialog',
  imports: [MatDialogModule, MatButtonModule],
  template: `
    <h2 mat-dialog-title>{{ data.title }}</h2>
    <mat-dialog-content>{{ data.message }}</mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button [mat-dialog-close]="false">Annuler</button>
      <button
        mat-flat-button
        [class.danger]="data.danger"
        [mat-dialog-close]="true"
        cdkFocusInitial
      >
        {{ data.confirmLabel ?? 'Confirmer' }}
      </button>
    </mat-dialog-actions>
  `,
})
export class ConfirmDialog {
  protected readonly data = inject<ConfirmDialogData>(MAT_DIALOG_DATA);
}
