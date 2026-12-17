import { Component, DestroyRef, inject, signal } from '@angular/core';

/**
 * DÉMO 4 : le parent appelle des MÉTHODES de l'enfant via `viewChild()`.
 *
 * Utile pour une action impérative (démarrer, réinitialiser, donner le focus...).
 * À utiliser avec modération : la plupart du temps, un `input()` suffit et garde
 * l'enfant indépendant.
 */
@Component({
  selector: 'app-stopwatch',
  template: `<span class="time">{{ seconds() }} s</span>`,
  styles: `
    .time {
      font: var(--mat-sys-headline-small);
      font-variant-numeric: tabular-nums;
    }
  `,
})
export class Stopwatch {
  readonly seconds = signal(0);
  private intervalId: ReturnType<typeof setInterval> | undefined;

  constructor() {
    // Nettoyage : sans ça, le setInterval continuerait après la destruction du composant.
    inject(DestroyRef).onDestroy(() => this.stop());
  }

  start(): void {
    if (this.intervalId === undefined) {
      // Zoneless : l'écran se met à jour car on modifie un SIGNAL dans le setInterval.
      // Avec une simple propriété `seconds = 0; seconds++`, rien ne s'afficherait.
      this.intervalId = setInterval(() => this.seconds.update((s) => s + 1), 1000);
    }
  }

  stop(): void {
    clearInterval(this.intervalId);
    this.intervalId = undefined;
  }

  reset(): void {
    this.stop();
    this.seconds.set(0);
  }
}
