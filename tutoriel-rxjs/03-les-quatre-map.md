# Étape 3 · Les quatre `xxxMap`

[Étape précédente](02-recherche.md) · [Sommaire](README.md) · [Étape suivante](04-combiner.md)

## L'idée

Les quatre font la même chose : pour chaque valeur reçue, lancer un autre Observable. Ils ne
diffèrent que sur une question : **que faire si le précédent n'est pas fini ?**

| Opérateur | Si le précédent est en cours... | Image |
|---|---|---|
| `switchMap` | je l'annule | tu changes de chaîne à la télé |
| `concatMap` | j'attends mon tour | la file à la caisse |
| `mergeMap` | je lance en parallèle | plusieurs caisses ouvertes |
| `exhaustMap` | j'ignore la nouvelle demande | l'ascenseur déjà appelé |

## Le code piège

On enregistre un emprunt (`POST`, 1,5 seconde) à chaque clic.

```ts
// src/app/features/rxjs-lab/steps/mapping-step.ts
import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import {
  catchError,
  concatMap,
  defer,
  EMPTY,
  exhaustMap,
  finalize,
  mergeMap,
  Observable,
  Subject,
  switchMap,
  tap,
} from 'rxjs';
import { EventLog, EventLogView } from '../event-log';
import { LabApi } from '../lab-api.service';
import { LabLoan } from '../lab.models';

@Component({
  selector: 'app-mapping-step',
  imports: [MatButtonModule, EventLogView],
  providers: [EventLog],
  template: `
    <div class="grid grid--2">
      <section class="panel">
        <p>
          <button mat-flat-button (click)="borrow()" [disabled]="saving()">Emprunter</button>
          <button mat-stroked-button (click)="checkServer()">Compter côté serveur</button>
          <button mat-button (click)="reset()">Remettre à zéro</button>
        </p>
        <p>
          Emprunts confirmés à l'écran : <strong class="screen">{{ confirmed() }}</strong>
        </p>
        <p>
          Emprunts enregistrés par le serveur : <strong class="server">{{ onServer() }}</strong>
        </p>
      </section>
      <app-event-log />
    </div>
  `,
})
export class MappingStep {
  private readonly api = inject(LabApi);
  private readonly log = inject(EventLog);
  /** Chaque clic passe dans ce flux : on peut alors choisir l'opérateur. */
  private readonly clicks = new Subject<number>();
  private clickCount = 0;

  protected readonly confirmed = signal(0);
  protected readonly onServer = signal(0);
  protected readonly saving = signal(false); // servira dans l'exercice

  constructor() {
    this.clicks
      .pipe(
        // ▼
        switchMap((n) => this.save(n)),
        // ▲
        takeUntilDestroyed(),
      )
      .subscribe(() => this.confirmed.update((c) => c + 1));
  }

  /**
   * `defer` exécute son contenu au moment de l'abonnement : le journal montre donc
   * le vrai départ de la requête, et pas le moment du clic.
   */
  private save(n: number): Observable<LabLoan> {
    return defer(() => {
      this.log.add(`→ clic ${n} : requête envoyée`);
      return this.api.createLoan(5, 'Sami');
    }).pipe(
      tap({
        next: () => this.log.add(`← clic ${n} : confirmé`),
        unsubscribe: () => this.log.add(`✕ clic ${n} : annulé côté navigateur`),
      }),
      catchError(() => EMPTY), // l'erreur est déjà affichée par errorInterceptor
    );
  }

  borrow(): void {
    this.clicks.next(++this.clickCount);
  }

  checkServer(): void {
    this.api.getLoans().subscribe((loans) => this.onServer.set(loans.length));
  }

  reset(): void {
    this.api.clearLoans().subscribe(() => {
      this.clickCount = 0;
      this.confirmed.set(0);
      this.onServer.set(0);
      this.log.clear();
    });
  }
}
```

```ts
// + AJOUTE dans src/app/features/rxjs-lab/rxjs-lab.steps.ts, dans LAB_STEPS
  {
    path: 'xxxmap',
    label: '3. Les xxxMap',
    loadComponent: () => import('./steps/mapping-step').then((m) => m.MappingStep),
  },
```

## Observe

Clique **trois fois vite** sur « Emprunter », attends deux secondes, puis « Compter côté serveur ».

L'écran confirme **1** emprunt. Le serveur en a enregistré **3** ! `switchMap` a annulé l'attente
de la réponse, pas le travail du serveur : Spring Boot avait déjà reçu les requêtes. Regarde son
terminal, les trois enregistrements y sont.

> **Règle** : `switchMap` pour **lire**, jamais pour **écrire**.

## Compare

Remplace le mot `switchMap` par chacun des autres. Avant chaque essai, clique sur « Remettre à
zéro » et **devine** le résultat des trois clics rapides.

| Opérateur | Confirmés | Sur le serveur | Durée totale |
|---|---|---|---|
| `switchMap` | 1 | 3 | 1,5 s |
| `mergeMap` | 3 | 3 | 1,5 s, tous en même temps |
| `concatMap` | 3 | 3 | 4,5 s, l'un après l'autre |
| `exhaustMap` | 1 | 1 | 1,5 s |

Pour un bouton « Enregistrer », on veut `exhaustMap` :

```ts
// ▼ REMPLACE dans src/app/features/rxjs-lab/steps/mapping-step.ts
        exhaustMap((n) => this.save(n)),
```

`concatMap` est le bon choix quand **chaque** action compte et que l'ordre est important, par exemple
des modifications successives d'un même document. `mergeMap` accepte une limite :
`mergeMap(fn, 3)` lance trois requêtes en parallèle au maximum.

## 🎯 À toi

L'utilisateur ne voit pas que son deuxième clic est ignoré. Désactive le bouton pendant
l'enregistrement grâce au signal `saving`, déjà lié au bouton. Il doit se réactiver même en cas
d'erreur.

<details>
<summary>Solution</summary>

```ts
// ▼ REMPLACE dans src/app/features/rxjs-lab/steps/mapping-step.ts
        exhaustMap((n) => {
          this.saving.set(true);
          return this.save(n).pipe(finalize(() => this.saving.set(false)));
        }),
```

`finalize` s'exécute dans tous les cas : succès, erreur ou annulation. Garde quand même `exhaustMap` :
le bouton désactivé est pour l'utilisateur, l'opérateur est la vraie protection.

</details>

[Étape suivante : combiner des appels](04-combiner.md)
