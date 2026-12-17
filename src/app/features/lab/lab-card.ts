import { Component, input } from '@angular/core';

/**
 * Cadre d'une démo, avec DEUX zones de projection :
 * - `<ng-content select="[demo]" />` : la démo elle-même ;
 * - `<ng-content select="[explain]" />` : l'explication.
 * Le parent choisit quelle balise va où grâce aux attributs `demo` et `explain`.
 */
@Component({
  selector: 'app-lab-card',
  template: `
    <section class="panel card">
      <h2 class="panel__title">
        <span class="num">{{ num() }}</span>
        {{ title() }}
      </h2>
      <div class="card__demo"><ng-content select="[demo]" /></div>
      <div class="card__explain muted"><ng-content select="[explain]" /></div>
    </section>
  `,
  styles: `
    .card {
      display: grid;
      gap: 1rem;
      align-content: start;
    }
    .num {
      display: grid;
      place-items: center;
      width: 28px;
      height: 28px;
      border-radius: 50%;
      font: var(--mat-sys-label-large);
      color: var(--mat-sys-on-primary);
      background: var(--mat-sys-primary);
    }
    .card__demo {
      padding: 1rem;
      border-radius: 12px;
      background: var(--mat-sys-surface-container-low);
    }
    .card__explain {
      font: var(--mat-sys-body-small);
      line-height: 1.5;
    }
  `,
})
export class LabCard {
  readonly num = input.required<number>();
  readonly title = input.required<string>();
}
