import { AsyncPipe, DatePipe } from '@angular/common';
import { Component, inject, input } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { LabBus } from './lab-bus.service';

/** DÉMO 5 (frère A) : envoie des messages dans le bus. */
@Component({
  selector: 'app-sibling-sender',
  imports: [MatFormFieldModule, MatInputModule, MatButtonModule],
  template: `
    <mat-form-field subscriptSizing="dynamic">
      <mat-label>Message de {{ name() }}</mat-label>
      <!-- #msg : variable de référence de template vers l'élément <input>. -->
      <input matInput #msg (keyup.enter)="send(msg)" />
    </mat-form-field>
    <button mat-flat-button (click)="send(msg)">Envoyer</button>
  `,
  styles: `
    :host {
      display: flex;
      gap: 0.5rem;
      align-items: center;
      flex-wrap: wrap;
    }
  `,
})
export class SiblingSender {
  readonly name = input('Frère A');
  private readonly bus = inject(LabBus);

  protected send(field: HTMLInputElement): void {
    if (field.value.trim()) {
      this.bus.send(this.name(), field.value.trim());
      field.value = '';
    }
  }
}

/** DÉMO 5 (frère B) : affiche ce que le frère A a envoyé, sans aucun lien direct avec lui. */
@Component({
  selector: 'app-sibling-receiver',
  imports: [AsyncPipe, DatePipe],
  template: `
    <p>
      Dernier message (signal) :
      @if (bus.lastMessage(); as m) {
        <strong>« {{ m.text }} »</strong> de {{ m.from }}
      } @else {
        <em>aucun</em>
      }
    </p>
    <!-- Le pipe async s'abonne à l'Observable ET se désabonne tout seul à la destruction. -->
    <ul>
      @for (m of bus.history$ | async; track m.at) {
        <li>{{ m.at | date: 'HH:mm:ss' }} · {{ m.from }} : {{ m.text }}</li>
      }
    </ul>
  `,
})
export class SiblingReceiver {
  protected readonly bus = inject(LabBus);
}
