import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { NotificationService } from '../services/notification.service';

/**
 * Guard **fonctionnel** `CanActivateFn` : protège les pages de création / modification.
 *
 * Valeurs de retour possibles :
 * - `true`   → la navigation continue ;
 * - `false`  → la navigation est annulée (l'utilisateur reste où il était) ;
 * - `UrlTree` → la navigation est REDIRIGÉE vers cette URL (préférable à `router.navigate`
 *   dans un guard, car le routeur gère proprement l'annulation).
 * On peut aussi renvoyer un Observable ou une Promise de ces valeurs.
 */
export const librarianGuard: CanActivateFn = () => {
  if (inject(AuthService).isLibrarian()) {
    return true;
  }
  inject(NotificationService).error('Réservé aux bibliothécaires. Change de rôle dans le menu.');
  return inject(Router).parseUrl('/dashboard');
};
