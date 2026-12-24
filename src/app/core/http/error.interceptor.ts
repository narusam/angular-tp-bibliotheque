import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { NotificationService } from '../services/notification.service';

/**
 * Centralise l'affichage des erreurs HTTP : un message clair pour l'utilisateur, au lieu
 * de répéter un `catchError` dans chaque composant.
 *
 * Important : on RELANCE l'erreur avec `throwError`. L'appelant peut ainsi encore réagir
 * (un resolver qui redirige, un formulaire qui réactive son bouton...).
 */
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const notifications = inject(NotificationService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      notifications.error(messageFor(error));
      return throwError(() => error);
    }),
  );
};

function messageFor(error: HttpErrorResponse): string {
  switch (error.status) {
    case 0: // aucune réponse du tout
    case 502: // le proxy de `ng serve` ne trouve pas Spring Boot
    case 504:
      return "Impossible de joindre l'API. Spring Boot est-il lancé (dossier backend) ?";
    case 404:
      return "La ressource demandée n'existe pas (404).";
    case 400:
    case 422:
      return 'Données refusées par le serveur. Vérifie le formulaire.';
    default:
      return `Erreur serveur (${error.status}). Réessaie plus tard.`;
  }
}
