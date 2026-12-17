import { Component, inject } from '@angular/core';
import { Shell } from './layout/shell/shell';
import { ThemeService } from './core/services/theme.service';

/**
 * Composant racine : il délègue toute la mise en page au `Shell`
 * (barre d'outils + menu latéral + <router-outlet>).
 */
@Component({
  selector: 'app-root',
  imports: [Shell],
  template: `<app-shell />`,
})
export class App {
  // Injecter le ThemeService ici le crée dès le démarrage : son `effect` applique
  // immédiatement le thème sauvegardé.
  private readonly theme = inject(ThemeService);
}
