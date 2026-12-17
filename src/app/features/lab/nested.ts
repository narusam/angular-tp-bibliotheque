import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { LabBus } from './lab-bus.service';

/**
 * DÉMO 6 : un PETIT-ENFANT parle au GRAND-PARENT.
 * Avec input/output, il faudrait faire passer l'événement par l'enfant intermédiaire
 * (« prop drilling »). En injectant le service fourni par le grand-parent, on évite ça.
 */
@Component({
  selector: 'app-grand-child',
  imports: [MatButtonModule],
  template: `
    <div class="box">
      Petit-enfant
      <button mat-stroked-button (click)="bus.send('Petit-enfant', 'Coucou grand-parent !')">
        Saluer le grand-parent
      </button>
    </div>
  `,
  styles: `
    .box {
      display: flex;
      gap: 0.75rem;
      align-items: center;
      padding: 0.75rem;
      border: 1px dashed var(--mat-sys-outline);
      border-radius: 12px;
    }
  `,
})
export class GrandChild {
  protected readonly bus = inject(LabBus);
}

/** L'enfant intermédiaire ne sait rien du message : il se contente d'afficher le petit-enfant. */
@Component({
  selector: 'app-middle-child',
  imports: [GrandChild],
  template: `
    <div class="box">
      Enfant intermédiaire
      <app-grand-child />
    </div>
  `,
  styles: `
    .box {
      display: grid;
      gap: 0.5rem;
      padding: 0.75rem;
      border: 1px dashed var(--mat-sys-outline-variant);
      border-radius: 12px;
    }
  `,
})
export class MiddleChild {}
