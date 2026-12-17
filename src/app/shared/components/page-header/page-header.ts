import { Component, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

/**
 * En-tête de page réutilisable, exemple de **projection de contenu** (`<ng-content>`).
 *
 * Le parent écrit :
 *   <app-page-header title="Livres" icon="menu_book">
 *     <span subtitle>42 livres</span>
 *     <button mat-flat-button>Ajouter</button>
 *   </app-page-header>
 *
 * - `<ng-content select="[subtitle]" />` reçoit les éléments qui ont l'attribut `subtitle` ;
 * - `<ng-content />` (sans select) reçoit tout le reste : ici les boutons d'action.
 * Le composant fournit la mise en forme, le parent fournit le contenu.
 */
@Component({
  selector: 'app-page-header',
  imports: [MatIconModule],
  template: `
    <header class="page-header">
      @if (icon()) {
        <mat-icon class="page-header__icon">{{ icon() }}</mat-icon>
      }
      <div class="page-header__text">
        <h1>{{ title() }}</h1>
        <p class="page-header__subtitle"><ng-content select="[subtitle]" /></p>
      </div>
      <div class="page-header__actions"><ng-content /></div>
    </header>
  `,
  styles: `
    .page-header {
      display: flex;
      align-items: center;
      gap: 1rem;
      margin-bottom: 1.5rem;
      flex-wrap: wrap;
    }
    .page-header__icon {
      width: 48px;
      height: 48px;
      font-size: 28px;
      display: grid;
      place-items: center;
      border-radius: 14px;
      color: var(--mat-sys-on-primary-container);
      background: var(--mat-sys-primary-container);
    }
    .page-header__text {
      flex: 1;
      min-width: 200px;
    }
    h1 {
      margin: 0;
      font: var(--mat-sys-headline-small);
    }
    .page-header__subtitle {
      margin: 0.15rem 0 0;
      color: var(--mat-sys-on-surface-variant);
    }
    .page-header__actions {
      display: flex;
      gap: 0.5rem;
    }
  `,
})
export class PageHeader {
  // `input.required` : le parent DOIT fournir la valeur, sinon erreur de compilation.
  readonly title = input.required<string>();
  // `input('')` : optionnel, avec une valeur par défaut.
  readonly icon = input('');
}
