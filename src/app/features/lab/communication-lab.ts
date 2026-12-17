import { Component, inject, signal, viewChild } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { PageHeader } from '../../shared/components/page-header/page-header';
import { CounterDisplay } from './counter-display';
import { LabBus } from './lab-bus.service';
import { LabCard } from './lab-card';
import { MiddleChild } from './nested';
import { SiblingReceiver, SiblingSender } from './siblings';
import { Stopwatch } from './stopwatch';
import { VolumeSlider } from './volume-slider';

/**
 * Page « Labo » : toutes les façons de faire communiquer des composants, côte à côte.
 * Ce composant est le PARENT (et le grand-parent) de toutes les démos.
 *
 * Où retrouver ces notions dans l'application « réelle » ?
 * - input / output      : BookFilters ↔ BookList, MemberSummary ↔ MemberList, graphiques
 * - model               : (ici seulement, c'est la démo de référence)
 * - viewChild           : Shell (sidenav), MemberList (paginator, sort)
 * - service partagé     : ReadingListService (table des livres ↔ badge), AuthorStore
 * - ng-content          : PageHeader, EmptyState, LabCard
 */
@Component({
  selector: 'app-communication-lab',
  imports: [
    MatButtonModule,
    MatIconModule,
    PageHeader,
    LabCard,
    CounterDisplay,
    VolumeSlider,
    Stopwatch,
    SiblingSender,
    SiblingReceiver,
    MiddleChild,
  ],
  // Une instance de LabBus pour CETTE page et tous ses descendants.
  providers: [LabBus],
  template: `
    <app-page-header title="Labo communication" icon="science">
      <span subtitle>Parent ↔ enfant, frères, petits-enfants : chaque technique en action.</span>
    </app-page-header>

    <div class="grid grid--2">
      <app-lab-card [num]="1" title="Parent → enfant : input() · Enfant → parent : output()">
        <div demo>
          <button mat-flat-button (click)="count.update(increment)">Parent : +1</button>
          <app-counter-display [count]="count()" (resetRequested)="onReset($event)" />
          @if (lastReset()) {
            <p class="muted">L'enfant a demandé un reset (valeur {{ lastReset() }}).</p>
          }
        </div>
        <p explain>
          Le parent possède le signal <code>count</code> et le passe à l'enfant avec
          <code>[count]</code>. L'enfant émet <code>(resetRequested)</code> ; le parent reçoit la
          valeur dans <code>$event</code> et décide de remettre à zéro.
        </p>
      </app-lab-card>

      <app-lab-card [num]="2" title="Liaison bidirectionnelle : model()">
        <div demo>
          <app-volume-slider [(volume)]="volume" />
          <p>
            Côté parent : volume = <strong>{{ volume() }}</strong>
          </p>
          <button mat-stroked-button (click)="volume.set(0)">Parent : couper le son</button>
        </div>
        <p explain>
          <code>[(volume)]="volume"</code> relie un <code>model()</code> de l'enfant à un signal du
          parent. Les deux peuvent écrire, et chacun voit la valeur de l'autre.
        </p>
      </app-lab-card>

      <app-lab-card [num]="3" title="Parent → méthodes de l'enfant : viewChild()">
        <div demo class="row">
          <app-stopwatch />
          <button mat-icon-button (click)="stopwatch().start()" aria-label="Démarrer">
            <mat-icon>play_arrow</mat-icon>
          </button>
          <button mat-icon-button (click)="stopwatch().stop()" aria-label="Pause">
            <mat-icon>pause</mat-icon>
          </button>
          <button mat-icon-button (click)="stopwatch().reset()" aria-label="Remise à zéro">
            <mat-icon>replay</mat-icon>
          </button>
        </div>
        <p explain>
          <code>viewChild.required(Stopwatch)</code> donne un signal vers l'instance de l'enfant :
          le parent appelle <code>start()</code>, <code>stop()</code>, <code>reset()</code>.
        </p>
      </app-lab-card>

      <app-lab-card [num]="4" title="Frère ↔ frère : service partagé">
        <div demo class="stack">
          <app-sibling-sender name="Frère A" />
          <app-sibling-receiver />
        </div>
        <p explain>
          Les deux composants sont frères : aucun ne contient l'autre. Ils injectent le même
          <code>LabBus</code>. Le dernier message est un <em>signal</em> (état), l'historique un
          <em>Observable</em> lu avec le pipe <code>async</code> (flux d'événements).
        </p>
      </app-lab-card>

      <app-lab-card [num]="5" title="Petit-enfant → grand-parent : injection hiérarchique">
        <div demo class="stack">
          <app-middle-child />
          <p>
            Grand-parent, dernier message reçu :
            <strong>{{ bus.lastMessage()?.text ?? '…' }}</strong>
          </p>
        </div>
        <p explain>
          <code>providers: [LabBus]</code> sur cette page : le petit-enfant injecte la même instance
          que le grand-parent, sans passer par l'enfant intermédiaire.
        </p>
      </app-lab-card>

      <app-lab-card [num]="6" title="Projection de contenu : ng-content">
        <div demo>
          Chaque cadre de cette page est un <code>&lt;app-lab-card&gt;</code>. Le titre arrive par
          <code>input()</code>, la démo et l'explication par deux
          <code>&lt;ng-content select&gt;</code>.
        </div>
        <p explain>
          Le composant fournit la structure et le style, le parent fournit le contenu HTML. Voir
          aussi <code>PageHeader</code> en haut de chaque page.
        </p>
      </app-lab-card>
    </div>
  `,
  styles: `
    .row {
      display: flex;
      align-items: center;
      gap: 0.25rem;
    }
    .stack {
      display: grid;
      gap: 0.75rem;
    }
  `,
})
export class CommunicationLab {
  protected readonly bus = inject(LabBus);

  protected readonly count = signal(0);
  protected readonly lastReset = signal<number | null>(null);
  protected readonly volume = signal(30);
  protected readonly stopwatch = viewChild.required(Stopwatch);

  protected readonly increment = (n: number) => n + 1;

  protected onReset(previous: number): void {
    this.lastReset.set(previous);
    this.count.set(0);
  }
}
