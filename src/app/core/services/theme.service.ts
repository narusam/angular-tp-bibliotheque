import { DOCUMENT, effect, inject, Injectable, signal } from '@angular/core';

export type ThemeMode = 'light' | 'dark';

const STORAGE_KEY = 'bibliotheque.theme';

/**
 * Thème clair / sombre.
 *
 * Le thème Material (voir `styles.scss`) utilise la fonction CSS `light-dark()` : il suffit
 * de changer la propriété `color-scheme` de <html> pour basculer TOUTES les couleurs.
 *
 * Exemple d'`effect()` utilisé à bon escient : synchroniser un signal avec quelque chose
 * d'extérieur à Angular (le DOM et le localStorage). Pour calculer une valeur à partir
 * d'une autre, on utiliserait `computed()`, jamais `effect()`.
 */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly document = inject(DOCUMENT);

  readonly mode = signal<ThemeMode>(this.readInitialMode());

  constructor() {
    // L'effect s'exécute une première fois, puis à chaque changement de `mode()`.
    effect(() => {
      const mode = this.mode();
      this.document.documentElement.style.colorScheme = mode;
      localStorage.setItem(STORAGE_KEY, mode);
    });
  }

  toggle(): void {
    this.mode.update((m) => (m === 'light' ? 'dark' : 'light'));
  }

  private readInitialMode(): ThemeMode {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') {
      return saved;
    }
    // Sinon on suit la préférence du système d'exploitation.
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
}
