import { Component, computed, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';

/**
 * DÉMO 1 et 2 : parent → enfant avec `input()`, enfant → parent avec `output()`.
 *
 * L'enfant AFFICHE le compteur mais ne le modifie jamais lui-même : il DEMANDE au parent
 * de le remettre à zéro en émettant `resetRequested`. Le parent reste le seul
 * propriétaire de la donnée (« data down, events up »).
 */
@Component({
  selector: 'app-counter-display',
  imports: [MatButtonModule],
  template: `
    <p>
      Valeur reçue du parent : <strong>{{ count() }}</strong>
      @if (isBig()) {
        <span class="big">(c'est beaucoup !)</span>
      }
    </p>
    <button mat-stroked-button (click)="resetRequested.emit(count())">
      Demander la remise à zéro
    </button>
  `,
  styles: `
    .big {
      color: var(--app-warning);
    }
  `,
})
export class CounterDisplay {
  readonly count = input.required<number>();
  /** Le type générique de `output<T>` est le type de la donnée émise ($event côté parent). */
  readonly resetRequested = output<number>();

  protected readonly isBig = computed(() => this.count() >= 5);
}
