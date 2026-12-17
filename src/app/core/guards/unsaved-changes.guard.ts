import { inject } from '@angular/core';
import { CanDeactivateFn } from '@angular/router';
import { ConfirmService } from '../services/confirm.service';

/**
 * Contrat que doit respecter un composant protégé par `unsavedChangesGuard`.
 * Le guard ne connaît pas le composant concret : il dépend seulement de cette interface.
 */
export interface HasUnsavedChanges {
  hasUnsavedChanges(): boolean;
}

/**
 * `CanDeactivateFn` : appelé quand on veut QUITTER la route.
 * Il reçoit l'instance du composant affiché. Ici il renvoie une **Promise<boolean>** :
 * le routeur attend la réponse de l'utilisateur avant de continuer ou d'annuler.
 */
export const unsavedChangesGuard: CanDeactivateFn<HasUnsavedChanges> = (component) => {
  if (!component.hasUnsavedChanges()) {
    return true;
  }
  return inject(ConfirmService).ask({
    title: 'Modifications non enregistrées',
    message: 'Tu vas perdre les changements du formulaire. Quitter quand même ?',
    confirmLabel: 'Quitter',
    danger: true,
  });
};
