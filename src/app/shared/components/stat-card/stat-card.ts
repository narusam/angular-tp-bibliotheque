import { Component, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

export type StatTone = 'primary' | 'success' | 'warning' | 'danger';

/**
 * Carte d'indicateur du tableau de bord : composant de **présentation** pur.
 * Il ne fait aucun appel HTTP et ne connaît aucun service : il affiche ce qu'on lui donne
 * en `input()`. Ce type de composant est très facile à réutiliser et à tester.
 */
@Component({
  selector: 'app-stat-card',
  imports: [MatIconModule],
  template: `
    <article class="stat" [attr.data-tone]="tone()">
      <mat-icon class="stat__icon">{{ icon() }}</mat-icon>
      <div>
        <p class="stat__label">{{ label() }}</p>
        <p class="stat__value">{{ value() }}</p>
        @if (hint()) {
          <p class="stat__hint">{{ hint() }}</p>
        }
      </div>
    </article>
  `,
  styles: `
    .stat {
      display: flex;
      gap: 1rem;
      align-items: center;
      padding: 1.1rem 1.25rem;
      border-radius: var(--app-radius);
      background: var(--mat-sys-surface-container-low);
      border: 1px solid var(--mat-sys-outline-variant);
      height: 100%;
    }
    .stat__icon {
      width: 44px;
      height: 44px;
      display: grid;
      place-items: center;
      border-radius: 12px;
      color: var(--tone);
      background: color-mix(in srgb, var(--tone) 14%, transparent);
    }
    .stat__label {
      margin: 0;
      font: var(--mat-sys-label-large);
      color: var(--mat-sys-on-surface-variant);
    }
    .stat__value {
      margin: 0.1rem 0 0;
      font: var(--mat-sys-headline-medium);
      font-weight: 600;
    }
    .stat__hint {
      margin: 0;
      font: var(--mat-sys-body-small);
      color: var(--mat-sys-on-surface-variant);
    }
    [data-tone='primary'] {
      --tone: var(--app-chart-1);
    }
    [data-tone='success'] {
      --tone: var(--app-success);
    }
    [data-tone='warning'] {
      --tone: var(--app-warning);
    }
    [data-tone='danger'] {
      --tone: var(--app-danger);
    }
  `,
})
export class StatCard {
  readonly label = input.required<string>();
  readonly value = input.required<string | number>();
  readonly icon = input('insights');
  readonly hint = input('');
  readonly tone = input<StatTone>('primary');
}
