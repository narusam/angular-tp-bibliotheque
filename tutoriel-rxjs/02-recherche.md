# Étape 2 · Une recherche fiable

[Étape précédente](01-bases.md) · [Sommaire](README.md) · [Étape suivante](03-les-quatre-map.md)

C'est le cas le plus courant en entreprise, et une question classique en entretien.

## Le code piège

```ts
// src/app/features/rxjs-lab/steps/search-step.ts
import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { catchError, debounceTime, distinctUntilChanged, map, of, switchMap, tap } from 'rxjs';
import { EventLog, EventLogView } from '../event-log';
import { LabApi } from '../lab-api.service';
import { LabBook } from '../lab.models';

@Component({
  selector: 'app-search-step',
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule, EventLogView],
  providers: [EventLog],
  template: `
    <div class="grid grid--2">
      <section class="panel">
        <mat-form-field>
          <mat-label>Titre du livre</mat-label>
          <input matInput [formControl]="query" />
        </mat-form-field>
        <p>
          Résultats affichés pour : <strong>« {{ shownFor() }} »</strong>
        </p>
        <ul>
          @for (book of books(); track book.id) {
            <li>{{ book.title }}</li>
          } @empty {
            <li class="muted">Aucun livre</li>
          }
        </ul>
      </section>
      <app-event-log />
    </div>
  `,
})
export class SearchStep {
  private readonly api = inject(LabApi);
  private readonly log = inject(EventLog);

  protected readonly query = new FormControl('', { nonNullable: true });
  protected readonly books = signal<LabBook[]>([]);
  protected readonly shownFor = signal('');

  constructor() {
    // ▼
    this.query.valueChanges.pipe(takeUntilDestroyed()).subscribe((text) => {
      this.log.add(`→ requête « ${text} »`);
      this.api.searchBooks(text).subscribe((books) => {
        this.log.add(`← réponse « ${text} »`);
        this.books.set(books);
        this.shownFor.set(text);
      });
    });
    // ▲
  }
}
```

```ts
// + AJOUTE dans src/app/features/rxjs-lab/rxjs-lab.steps.ts, dans LAB_STEPS
  {
    path: 'recherche',
    label: '2. Recherche',
    loadComponent: () => import('./steps/search-step').then((m) => m.SearchStep),
  },
```

## Observe

Tape **lune** d'un coup, assez vite. Regarde le journal :

- quatre requêtes partent, une par lettre ;
- les réponses reviennent dans le désordre : « lune » d'abord, « l » en dernier ;
- le champ contient « lune », mais la page affiche les résultats de « l ». **L'écran ment.**

C'est une *race condition*. Le `subscribe` dans un `subscribe` est le signe qui doit t'alerter :
personne ne relie les réponses entre elles.

## Corrige

```ts
// ▼ REMPLACE dans src/app/features/rxjs-lab/steps/search-step.ts
    this.query.valueChanges
      .pipe(
        debounceTime(300), // attend 300 ms sans frappe
        map((text) => text.trim()),
        distinctUntilChanged(), // ignore si le texte n'a pas changé
        switchMap((text) => {
          this.log.add(`→ requête « ${text} »`);
          return this.api.searchBooks(text).pipe(
            tap({
              next: () => this.log.add(`← réponse « ${text} »`),
              unsubscribe: () => this.log.add(`✕ annulée « ${text} »`),
            }),
            map((books) => ({ text, books })),
            // À L'INTÉRIEUR du switchMap : seule cette recherche échoue.
            catchError(() => {
              this.log.add(`! erreur « ${text} »`);
              return of({ text, books: [] as LabBook[] });
            }),
          );
        }),
        takeUntilDestroyed(),
      )
      .subscribe(({ text, books }) => {
        this.books.set(books);
        this.shownFor.set(text);
      });
```

Retape « lune » vite : une seule requête. Tape maintenant « l », attends une demi-seconde, puis
continue « une » : la requête de « l » est **annulée** (visible aussi dans l'onglet Réseau).

| Opérateur | Son rôle ici |
|---|---|
| `debounceTime(300)` | moins de requêtes |
| `distinctUntilChanged()` | pas deux fois la même |
| `switchMap` | **le vrai correctif** : la nouvelle recherche annule l'ancienne |
| `catchError` | la recherche survit à une panne |

`debounceTime` seul ne suffit pas : il réduit le risque, mais une réponse lente peut encore arriver
après une autre. C'est `switchMap` qui garantit l'ordre.

## Le deuxième piège : `catchError` mal placé

1. Arrête Spring Boot (`Ctrl+C`) et tape une recherche : le journal affiche une erreur.
2. Relance Spring Boot, tape autre chose : la recherche **remarche**.
3. Déplace maintenant le `catchError` **après** le `switchMap(...)`, dans le `pipe` extérieur (il doit
   y renvoyer `of({ text: '', books: [] as LabBook[] })`). Refais l'expérience : après la première
   erreur, la recherche est morte jusqu'au rechargement de la page.

Pourquoi ? Une erreur **termine** un Observable, toujours. À l'intérieur, elle termine une requête. À
l'extérieur, elle termine le flux de saisie. Remets ensuite `catchError` à sa place.

## 🎯 À toi

N'envoie pas de requête si le texte fait moins de deux caractères : affiche simplement une liste vide.
Attention, un `filter` ne convient pas. Pourquoi ?

<details>
<summary>Solution</summary>

Avec `filter`, effacer le champ laisserait les anciens résultats à l'écran, et une requête en cours ne
serait pas annulée. On renvoie donc un résultat vide **depuis** le `switchMap` :

```ts
// ▼ REMPLACE dans src/app/features/rxjs-lab/steps/search-step.ts
    this.query.valueChanges
      .pipe(
        debounceTime(300),
        map((text) => text.trim()),
        distinctUntilChanged(),
        switchMap((text) => {
          if (text.length < 2) {
            return of({ text, books: [] as LabBook[] });
          }
          this.log.add(`→ requête « ${text} »`);
          return this.api.searchBooks(text).pipe(
            tap({
              next: () => this.log.add(`← réponse « ${text} »`),
              unsubscribe: () => this.log.add(`✕ annulée « ${text} »`),
            }),
            map((books) => ({ text, books })),
            catchError(() => of({ text, books: [] as LabBook[] })),
          );
        }),
        takeUntilDestroyed(),
      )
      .subscribe(({ text, books }) => {
        this.books.set(books);
        this.shownFor.set(text);
      });
```

</details>

[Étape suivante : les quatre xxxMap](03-les-quatre-map.md)
