import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { finalize } from 'rxjs';
import { LoadingService } from '../services/loading.service';

/**
 * Intercepteur **fonctionnel** : une simple fonction (req, next) => Observable.
 * Il est appelé pour CHAQUE requête faite avec HttpClient (déclaré dans `app.config.ts`).
 *
 * `finalize` s'exécute quand l'Observable se termine, que ce soit en succès, en erreur
 * ou par désabonnement (ex. `switchMap` qui annule une ancienne recherche) : le compteur
 * est donc toujours décrémenté.
 */
export const loadingInterceptor: HttpInterceptorFn = (req, next) => {
  const loading = inject(LoadingService);
  loading.start();
  return next(req).pipe(finalize(() => loading.stop()));
};
