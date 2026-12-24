# Étape 7 · Suivre en direct : polling et SSE

[Étape précédente](06-cache.md) · [Sommaire](README.md) · [Étape suivante](08-angular-moderne.md)

## L'idée

Deux façons de savoir ce qui se passe sur le serveur :

- **Polling** : le navigateur demande toutes les X secondes « c'est fini ? ». Simple, marche partout.
- **SSE** (*Server-Sent Events*) : la connexion reste ouverte et le serveur écrit quand il veut.

## Le code piège

```ts
// src/app/features/rxjs-lab/steps/live-step.ts
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import {
  BehaviorSubject,
  EMPTY,
  exhaustMap,
  interval,
  Observable,
  scan,
  switchMap,
  takeWhile,
  timer,
} from 'rxjs';
import { EventLog, EventLogView } from '../event-log';
import { LAB_URL, LabApi } from '../lab-api.service';
import { ExportJob, LabNotification } from '../lab.models';

@Component({
  selector: 'app-live-step',
  imports: [MatButtonModule, MatProgressBarModule, EventLogView],
  providers: [EventLog],
  template: `
    <div class="grid grid--2">
      <section class="panel">
        <h3 class="panel__title">Export (polling)</h3>
        <button mat-flat-button (click)="startExport()">Lancer l'export</button>
        @if (job(); as j) {
          <p class="job">{{ j.status }} : {{ j.progress }} %</p>
          <mat-progress-bar [value]="j.progress" />
        }
      </section>

      <section class="panel">
        <h3 class="panel__title">
          Notifications (SSE) <span class="spacer"></span>
          <button mat-button (click)="paused$.next(!paused$.value)">Pause / reprise</button>
        </h3>
        <ul class="notifications">
          @for (n of notifications(); track n.id) {
            <li>{{ n.sentAt }} {{ n.message }}</li>
          } @empty {
            <li class="muted">En attente...</li>
          }
        </ul>
      </section>
      <app-event-log />
    </div>
  `,
})
export class LiveStep {
  private readonly api = inject(LabApi);
  private readonly log = inject(EventLog);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly paused$ = new BehaviorSubject(false); // servira dans l'exercice
  protected readonly job = signal<ExportJob | null>(null);

  // ▼ notifications
  protected readonly notifications = signal<LabNotification[]>([]);
  // ▲ notifications

  startExport(): void {
    // ▼ export
    this.api.startExport().subscribe((started) => {
      interval(1000).subscribe(() => {
        this.api.getExport(started.id).subscribe((job) => {
          this.log.add(`${job.progress} %`);
          this.job.set(job);
        });
      });
    });
    // ▲ export
  }

  // ▼ connexion
  // ▲ connexion
}
```

```ts
// + AJOUTE dans src/app/features/rxjs-lab/rxjs-lab.steps.ts, dans LAB_STEPS
  {
    path: 'direct',
    label: '7. En direct',
    loadComponent: () => import('./steps/live-step').then((m) => m.LiveStep),
  },
```

## Observe

Lance l'export et attends 100 %. Les requêtes **continuent**, chaque seconde, même si tu changes de
page. Avec mille utilisateurs, c'est le serveur qui souffre.

## Corrige le polling

```ts
// ▼ REMPLACE (export) dans src/app/features/rxjs-lab/steps/live-step.ts
    this.api
      .startExport()
      .pipe(
        switchMap(({ id }) =>
          // Émet tout de suite (0), puis toutes les secondes.
          timer(0, 1000).pipe(
            // Si une réponse tarde, on saute un tour au lieu d'empiler les requêtes.
            exhaustMap(() => this.api.getExport(id)),
          ),
        ),
        // `true` = laisse aussi passer la dernière valeur (TERMINE), puis s'arrête.
        takeWhile((job) => job.status === 'EN_COURS', true),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (job) => {
          this.log.add(`${job.progress} %`);
          this.job.set(job);
        },
        complete: () => this.log.add('Export terminé, plus de requêtes'),
      });
```

Sans le `true` de `takeWhile`, l'écran resterait bloqué sur la valeur juste avant 100 %. C'est un
oubli très fréquent.

## Reçois les notifications (SSE)

Le navigateur fournit `EventSource`, qui n'est pas un Observable. On l'enveloppe donc avec
`new Observable`. C'est la technique pour **n'importe quelle** API à base de callbacks.

```ts
// ▼ REMPLACE (connexion) dans src/app/features/rxjs-lab/steps/live-step.ts
  private connect(): Observable<LabNotification> {
    return new Observable<LabNotification>((subscriber) => {
      const source = new EventSource(`${LAB_URL}/notifications/stream`);
      this.log.add('SSE ouvert');
      source.onmessage = (event: MessageEvent<string>) =>
        subscriber.next(JSON.parse(event.data) as LabNotification);
      // Pas de `onerror` : EventSource se reconnecte tout seul après une coupure.

      // La fonction renvoyée est appelée au désabonnement. L'oublier = connexion jamais fermée.
      return () => {
        source.close();
        this.log.add('SSE fermé');
      };
    });
  }
```

Puis affiche les cinq dernières :

```ts
// ▼ REMPLACE (notifications) dans src/app/features/rxjs-lab/steps/live-step.ts
  protected readonly notifications = toSignal(
    this.connect().pipe(
      // `scan` accumule, comme Array.reduce, mais émet à chaque étape.
      scan((list, n) => [n, ...list].slice(0, 5), [] as LabNotification[]),
    ),
    { initialValue: [] },
  );
```

Une notification arrive toutes les deux secondes. Change de page : le terminal de Spring Boot
affiche « Client SSE deconnecte » au message suivant. `toSignal` s'est désabonné tout seul.

`EventSource` ne passe pas par `HttpClient`, donc pas par tes intercepteurs. Il ne permet pas non plus
d'ajouter des en-têtes comme `Authorization` : pense-y le jour où l'API sera protégée.

## 🎯 À toi

Fais marcher « Pause / reprise » : en pause, la connexion est fermée. À la reprise, elle se rouvre et
la liste **garde** les anciennes notifications.

<details>
<summary>Solution</summary>

```ts
// ▼ REMPLACE (notifications) dans src/app/features/rxjs-lab/steps/live-step.ts
  protected readonly notifications = toSignal(
    this.paused$.pipe(
      switchMap((paused) => (paused ? EMPTY : this.connect())),
      scan((list, n) => [n, ...list].slice(0, 5), [] as LabNotification[]),
    ),
    { initialValue: [] },
  );
```

`EMPTY` se termine sans rien émettre : `switchMap` se désabonne de la connexion, ce qui la ferme.
`scan` est **après** le `switchMap`, donc sa liste survit à la pause.

</details>

[Étape suivante : RxJS et signals](08-angular-moderne.md)
