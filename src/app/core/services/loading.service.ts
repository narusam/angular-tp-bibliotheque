import { computed, Injectable, signal } from '@angular/core';

/**
 * Compte les requêtes HTTP en cours. Alimenté par `loadingInterceptor`, lu par la barre
 * de navigation qui affiche une barre de progression.
 *
 * On compte au lieu d'utiliser un simple booléen : si deux requêtes partent en même
 * temps, la barre ne doit disparaître qu'à la fin de la DEUXIÈME.
 */
@Injectable({ providedIn: 'root' })
export class LoadingService {
  // Le signal modifiable reste privé...
  private readonly pending = signal(0);

  // ... et on expose une valeur dérivée en lecture seule. `computed` se recalcule
  // automatiquement quand `pending` change, et seulement à ce moment-là.
  readonly isLoading = computed(() => this.pending() > 0);

  start(): void {
    this.pending.update((n) => n + 1);
  }

  stop(): void {
    this.pending.update((n) => Math.max(0, n - 1));
  }
}
