import { inject, Injectable } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { firstValueFrom } from 'rxjs';
import {
  ConfirmDialog,
  ConfirmDialogData,
} from '../../shared/components/confirm-dialog/confirm-dialog';

/**
 * Ouvre une boîte de confirmation et renvoie une **Promise<boolean>**.
 *
 * Pourquoi une Promise ici et pas un Observable ?
 * - La réponse arrive UNE seule fois (oui ou non) : c'est exactement ce que modélise une Promise.
 * - On peut l'utiliser avec `async/await`, ce qui rend le code appelant très lisible :
 *     if (await this.confirm.ask({ ... })) { ... }
 *
 * `firstValueFrom(obs$)` convertit un Observable en Promise : elle se résout avec la
 * première valeur émise puis se désabonne toute seule.
 */
@Injectable({ providedIn: 'root' })
export class ConfirmService {
  private readonly dialog = inject(MatDialog);

  async ask(data: ConfirmDialogData): Promise<boolean> {
    const ref = this.dialog.open<ConfirmDialog, ConfirmDialogData, boolean>(ConfirmDialog, {
      data,
      width: '420px',
    });
    // `afterClosed()` émet la valeur passée à `close()`, ou `undefined` si on clique dehors.
    const result = await firstValueFrom(ref.afterClosed());
    return result === true;
  }
}
