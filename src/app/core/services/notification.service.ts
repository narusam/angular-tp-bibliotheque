import { inject, Injectable } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';

/**
 * Petite façade au-dessus de MatSnackBar. Les composants appellent `success()` ou `error()`
 * sans connaître les options d'affichage : si on change de librairie de notifications un
 * jour, seul ce fichier change.
 */
@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly snackBar = inject(MatSnackBar);

  success(message: string): void {
    this.snackBar.open(message, 'OK', { duration: 3000, panelClass: 'snack-success' });
  }

  error(message: string): void {
    this.snackBar.open(message, 'Fermer', { duration: 6000, panelClass: 'snack-error' });
  }
}
