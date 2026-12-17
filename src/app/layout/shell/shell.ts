import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { Component, computed, inject, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatBadgeModule } from '@angular/material/badge';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatMenuModule } from '@angular/material/menu';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSidenav, MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';
import { LoadingService } from '../../core/services/loading.service';
import { ReadingListService } from '../../core/services/reading-list.service';
import { ThemeService } from '../../core/services/theme.service';
import { NAV_ITEMS } from './nav-items';

/**
 * Mise en page générale : barre d'outils en haut, menu latéral à gauche, page au centre.
 *
 * Responsive : sur mobile le menu passe en mode « over » (il recouvre la page et se ferme
 * après un clic) ; sur grand écran il est fixe (« side »).
 */
@Component({
  selector: 'app-shell',
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    MatSidenavModule,
    MatToolbarModule,
    MatListModule,
    MatIconModule,
    MatButtonModule,
    MatBadgeModule,
    MatMenuModule,
    MatTooltipModule,
    MatDividerModule,
    MatProgressBarModule,
  ],
  templateUrl: './shell.html',
  styleUrl: './shell.scss',
})
export class Shell {
  private readonly breakpoints = inject(BreakpointObserver);
  private readonly router = inject(Router);

  // Services lus par le template : `protected` = accessible au template, pas à l'extérieur.
  protected readonly auth = inject(AuthService);
  protected readonly loading = inject(LoadingService);
  protected readonly readingList = inject(ReadingListService);
  protected readonly theme = inject(ThemeService);

  protected readonly navItems = NAV_ITEMS;

  /**
   * `toSignal` transforme un Observable en signal. Il s'abonne tout de suite et se
   * DÉSABONNE automatiquement quand le composant est détruit : pas de fuite mémoire.
   */
  protected readonly isHandset = toSignal(
    this.breakpoints
      .observe([Breakpoints.Handset, Breakpoints.TabletPortrait])
      .pipe(map((state) => state.matches)),
    { initialValue: false },
  );

  protected readonly sidenavMode = computed(() => (this.isHandset() ? 'over' : 'side'));

  /** `viewChild` : référence vers un composant enfant de NOTRE template (ici le sidenav). */
  private readonly sidenav = viewChild.required(MatSidenav);

  protected toggleNav(): void {
    void this.sidenav().toggle();
  }

  constructor() {
    // Sur mobile, on ferme le menu après chaque navigation.
    // `takeUntilDestroyed` est inutile ici car le Shell vit aussi longtemps que l'app,
    // mais `toSignal` / `takeUntilDestroyed` restent le bon réflexe ailleurs.
    this.router.events.pipe(filter((e) => e instanceof NavigationEnd)).subscribe(() => {
      if (this.isHandset()) {
        void this.sidenav().close();
      }
    });
  }
}
