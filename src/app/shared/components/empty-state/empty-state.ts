import { Component, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

/** Message affiché quand une liste est vide. Le contenu projeté sert pour un bouton d'action. */
@Component({
  selector: 'app-empty-state',
  imports: [MatIconModule],
  template: `
    <div class="empty">
      <mat-icon>{{ icon() }}</mat-icon>
      <p>{{ message() }}</p>
      <ng-content />
    </div>
  `,
  styles: `
    .empty {
      display: grid;
      justify-items: center;
      gap: 0.5rem;
      padding: 2.5rem 1rem;
      text-align: center;
      color: var(--mat-sys-on-surface-variant);
    }
    mat-icon {
      width: 48px;
      height: 48px;
      font-size: 48px;
      opacity: 0.6;
    }
    p {
      margin: 0;
    }
  `,
})
export class EmptyState {
  readonly message = input('Aucun élément.');
  readonly icon = input('inbox');
}
