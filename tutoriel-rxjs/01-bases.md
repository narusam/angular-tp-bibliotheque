# Étape 1 · Les bases : froid, chaud, et désabonnement

[Étape précédente](00-preparation.md) · [Sommaire](README.md) · [Étape suivante](02-recherche.md)

## L'idée

Un **Observable** est un flux de valeurs dans le temps. Il peut émettre zéro, une ou plusieurs
valeurs, puis se terminer ou échouer.

- **Froid** : chaque abonné déclenche sa propre exécution. `http.get()` et `interval()` sont froids.
- **Chaud** : la source émet de toute façon, les abonnés prennent le flux en route. Un `Subject` est
  chaud.

`BehaviorSubject` est un `Subject` qui garde la dernière valeur et la donne à chaque nouvel abonné.

## Le code

```ts
// src/app/features/rxjs-lab/steps/basics-step.ts
import { Component, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { BehaviorSubject, filter, interval, map, Subject, take, tap } from 'rxjs';
import { EventLog, EventLogView } from '../event-log';
import { LabApi } from '../lab-api.service';

@Component({
  selector: 'app-basics-step',
  imports: [MatButtonModule, EventLogView],
  providers: [EventLog],
  template: `
    <div class="grid grid--2">
      <section class="panel">
        <h3 class="panel__title">Froid : une exécution par abonné</h3>
        <button mat-stroked-button (click)="prepare()">Préparer sans s'abonner</button>
        <button mat-stroked-button (click)="subscribeTwice()">S'abonner deux fois</button>

        <h3>Chaud : Subject et BehaviorSubject</h3>
        <button mat-stroked-button (click)="compareSubjects()">Abonné en retard</button>

        <h3>Un flux qui ne finit jamais</h3>
        <button mat-stroked-button (click)="startTicking()">Démarrer le tic-tac</button>
      </section>
      <app-event-log />
    </div>
  `,
})
export class BasicsStep {
  private readonly api = inject(LabApi);
  private readonly log = inject(EventLog);
  private readonly destroyRef = inject(DestroyRef);

  prepare(): void {
    this.api.getStats(); // aucun subscribe : aucune requête
    this.log.add('Observable créé, regarde l’onglet Réseau');
  }

  subscribeTwice(): void {
    const stats$ = this.api.getStats().pipe(
      // `map` transforme la valeur, `tap` observe sans rien changer.
      map((stats) => stats.callNumber),
      tap((n) => console.log('Appel numéro', n)),
    );
    stats$.subscribe((n) => this.log.add(`Abonné A : appel n° ${n}`));
    stats$.subscribe((n) => this.log.add(`Abonné B : appel n° ${n}`));
  }

  compareSubjects(): void {
    const subject = new Subject<string>();
    const behavior = new BehaviorSubject('valeur initiale');

    subject.next('émise trop tôt');
    behavior.next('émise trop tôt');

    subject.subscribe((v) => this.log.add(`Subject : ${v}`));
    behavior.subscribe((v) => this.log.add(`BehaviorSubject : ${v}`));

    subject.next('émise après');
    behavior.next('émise après');
  }

  startTicking(): void {
    // ▼
    interval(1000).subscribe((n) => {
      console.log('tic', n);
      this.log.add(`tic ${n}`);
    });
    // ▲
  }
}
```

Déclare l'étape :

```ts
// + AJOUTE dans src/app/features/rxjs-lab/rxjs-lab.steps.ts, dans LAB_STEPS
  {
    path: 'bases',
    label: '1. Bases',
    loadComponent: () => import('./steps/basics-step').then((m) => m.BasicsStep),
  },
```

## Observe

1. **Préparer sans s'abonner** : aucune requête dans l'onglet Réseau.
2. **S'abonner deux fois** : deux requêtes partent, et les deux numéros d'appel sont différents.
   (La réponse B arrive un peu après la A : Chrome met en file deux `GET` identiques.)
3. **Abonné en retard** : le `Subject` a perdu la première valeur, le `BehaviorSubject` l'a gardée.
4. ⚠️ **Le piège** : ouvre la console, démarre le tic-tac, puis va sur la page « Livres ». Les
   « tic » continuent ! Le composant n'existe plus, mais son abonnement si. C'est une **fuite
   mémoire**. Recharge la page (F5) pour l'arrêter.

## Corrige

```ts
// ▼ REMPLACE dans src/app/features/rxjs-lab/steps/basics-step.ts
    interval(1000)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((n) => {
        console.log('tic', n);
        this.log.add(`tic ${n}`);
      });
```

`takeUntilDestroyed` termine le flux quand le composant est détruit. On lui passe `destroyRef` car on
est dans une méthode : sans argument, il ne marche que dans un constructeur ou un initialiseur de
propriété (le « contexte d'injection »).

**Et pour HTTP ?** Une requête se termine après sa réponse, donc pas de fuite durable. Mais se
désabonner avant annule la requête, ce qui évite de réagir sur une page que l'utilisateur a quittée.

**Où le placer ?** En dernier dans le `pipe`. Placé avant un `switchMap`, il ne couperait pas le
flux intérieur.

## 🎯 À toi

Fais en sorte que le tic-tac n'affiche que les nombres pairs, et s'arrête tout seul après cinq
affichages. Les imports nécessaires sont déjà là.

<details>
<summary>Solution</summary>

```ts
// ▼ REMPLACE dans src/app/features/rxjs-lab/steps/basics-step.ts
    interval(1000)
      .pipe(
        filter((n) => n % 2 === 0),
        take(5),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (n) => this.log.add(`tic ${n}`),
        complete: () => this.log.add('Terminé'),
      });
```

L'ordre compte : avec `take(5)` avant `filter`, tu n'aurais que trois affichages (0, 2 et 4).

</details>

[Étape suivante : une recherche fiable](02-recherche.md)
