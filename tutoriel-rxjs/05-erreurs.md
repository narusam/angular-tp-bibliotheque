# Étape 5 · Gérer les pannes

[Étape précédente](04-combiner.md) · [Sommaire](README.md) · [Étape suivante](06-cache.md)

## Le code piège

`/unstable` échoue deux fois sur trois, `/slow` met 5 secondes à répondre.

```ts
// src/app/features/rxjs-lab/steps/errors-step.ts
import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import {
  catchError,
  defer,
  finalize,
  Observable,
  of,
  retry,
  tap,
  throwError,
  timeout,
  TimeoutError,
  timer,
} from 'rxjs';
import { EventLog, EventLogView } from '../event-log';
import { LabApi } from '../lab-api.service';
import { LabMessage } from '../lab.models';

@Component({
  selector: 'app-errors-step',
  imports: [MatButtonModule, MatProgressBarModule, EventLogView],
  providers: [EventLog],
  template: `
    <div class="grid grid--2">
      <section class="panel">
        <button mat-flat-button (click)="load(api.getUnstable())">Service instable</button>
        <button mat-flat-button (click)="load(api.getSlow())">Service lent</button>
        @if (loading()) {
          <p class="loading">Chargement...</p>
          <mat-progress-bar mode="indeterminate" />
        }
        <p class="message">{{ message() }}</p>
      </section>
      <app-event-log />
    </div>
  `,
})
export class ErrorsStep {
  protected readonly api = inject(LabApi);
  private readonly log = inject(EventLog);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly loading = signal(false);
  protected readonly message = signal('');

  load(source$: Observable<LabMessage>): void {
    this.loading.set(true);
    this.message.set('');

    // ▼
    source$.subscribe((result) => {
      this.message.set(result.message);
      this.loading.set(false);
    });
    // ▲
  }
}
```

```ts
// + AJOUTE dans src/app/features/rxjs-lab/rxjs-lab.steps.ts, dans LAB_STEPS
  {
    path: 'erreurs',
    label: '5. Erreurs',
    loadComponent: () => import('./steps/errors-step').then((m) => m.ErrorsStep),
  },
```

## Observe

Clique sur « Service instable ». La première tentative échoue et « Chargement... » reste affiché
**pour toujours** : le code qui l'arrête est dans `next`, qui n'est jamais appelé.

## Corrige

```ts
// ▼ REMPLACE dans src/app/features/rxjs-lab/steps/errors-step.ts
    // `defer` relance ce bloc à CHAQUE abonnement, donc à chaque tentative de `retry`.
    defer(() => {
      this.log.add('→ tentative');
      return source$;
    })
      .pipe(
        // 1. Chaque tentative a 2 secondes pour répondre.
        timeout(2000),
        tap({ error: (e: Error) => this.log.add(`! échec (${e.name})`) }),
        // 2. Deux nouvelles tentatives : après 500 ms, puis après 1 s.
        retry({ count: 2, delay: (_error, attempt) => timer(500 * 2 ** (attempt - 1)) }),
        // 3. Toujours en échec ? On donne une valeur de secours.
        catchError((error: unknown) =>
          of({
            message:
              error instanceof TimeoutError
                ? 'Le service est trop lent, réessaie plus tard.'
                : 'Le service est en panne, réessaie plus tard.',
          }),
        ),
        // 4. Dans tous les cas, on arrête l'indicateur de chargement.
        finalize(() => this.loading.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((result) => {
        this.log.add(`Affiché : ${result.message}`);
        this.message.set(result.message);
      });
```

« Service instable » finit par réussir. « Service lent » abandonne après trois essais de 2 secondes.

**L'ordre est la clé.** Lis le `pipe` de haut en bas :

- `timeout` avant `retry` : le délai vaut pour chaque tentative. Après, il vaudrait pour le total.
- `catchError` après `retry` : avant, il transformerait l'erreur en succès et `retry` ne verrait
  jamais d'échec.

Le délai qui double (500 ms, 1 s...) s'appelle *exponential backoff* : on laisse au serveur le temps de
se remettre.

> **Tu as vu plusieurs messages rouges en bas de l'écran ?** `errorInterceptor` voit passer chaque
> tentative ratée, pas seulement la dernière. C'est logique : `retry` se réabonne, et toute la chaîne
> HTTP est rejouée, intercepteurs compris.

> **Ne mets pas `retry` sur un `POST`.** Si le serveur a enregistré mais que la réponse s'est perdue,
> tu enregistres deux fois.

## 🎯 À toi

Relancer n'a de sens que si l'erreur peut disparaître. Un 404 restera un 404. Modifie `retry` pour ne
relancer **que** les erreurs 503 et les dépassements de délai.

Indice : la fonction `delay` peut renvoyer un Observable en erreur pour abandonner tout de suite.

<details>
<summary>Solution</summary>

```ts
// ▼ REMPLACE dans src/app/features/rxjs-lab/steps/errors-step.ts
    defer(() => {
      this.log.add('→ tentative');
      return source$;
    })
      .pipe(
        timeout(2000),
        tap({ error: (e: Error) => this.log.add(`! échec (${e.name})`) }),
        retry({
          count: 2,
          delay: (error: unknown, attempt) => {
            const temporary =
              error instanceof TimeoutError ||
              (error instanceof HttpErrorResponse && error.status === 503);
            return temporary ? timer(500 * 2 ** (attempt - 1)) : throwError(() => error);
          },
        }),
        catchError(() => of({ message: 'Le service ne répond pas, réessaie plus tard.' })),
        finalize(() => this.loading.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((result) => {
        this.log.add(`Affiché : ${result.message}`);
        this.message.set(result.message);
      });
```

</details>

[Étape suivante : mettre en cache](06-cache.md)
