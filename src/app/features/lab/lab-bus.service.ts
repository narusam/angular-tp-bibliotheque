import { Injectable, signal } from '@angular/core';
import { scan, Subject } from 'rxjs';

export interface LabMessage {
  from: string;
  text: string;
  at: Date;
}

/**
 * DÉMOS 5 et 6 : service partagé entre composants qui ne sont pas parent / enfant direct.
 *
 * Il n'est PAS `providedIn: 'root'` : il est déclaré dans `providers` de
 * CommunicationLab. Chaque page « Labo » a donc SA propre instance, partagée par tous
 * ses descendants (enfants, petits-enfants...). C'est l'injection hiérarchique.
 *
 * Deux styles côte à côte, pour comparer :
 * - un **signal** pour un ÉTAT (le dernier message) : on lit sa valeur actuelle ;
 * - un **Subject** RxJS pour un FLUX D'ÉVÉNEMENTS : on réagit à chaque émission, et
 *   `scan` accumule l'historique (comme `reduce` sur un tableau, mais dans le temps).
 */
@Injectable()
export class LabBus {
  readonly lastMessage = signal<LabMessage | null>(null);

  private readonly events = new Subject<LabMessage>();
  /** Historique des 5 derniers messages, affiché avec le pipe `async`. */
  readonly history$ = this.events.pipe(
    scan((all, msg) => [msg, ...all].slice(0, 5), [] as LabMessage[]),
  );

  send(from: string, text: string): void {
    const message = { from, text, at: new Date() };
    this.lastMessage.set(message);
    this.events.next(message);
  }
}
