# Étape 4 · Combiner des appels

[Étape précédente](03-les-quatre-map.md) · [Sommaire](README.md) · [Étape suivante](05-erreurs.md)

## L'idée

| Situation | Outil |
|---|---|
| L'appel B a besoin du résultat de A | `switchMap` |
| A et B sont indépendants, je veux tout à la fin | `forkJoin` (l'équivalent de `Promise.all`) |
| Je recalcule dès que A **ou** B change | `combineLatest` |

## Le code piège

À gauche, la fiche d'un livre (livre, puis son auteur, plus les statistiques). À droite, une liste
filtrée par genre.

```ts
// src/app/features/rxjs-lab/steps/combine-step.ts
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { BehaviorSubject, combineLatest, forkJoin, map, switchMap } from 'rxjs';
import { EventLog, EventLogView } from '../event-log';
import { LabApi } from '../lab-api.service';
import { LabAuthor, LabBook, LabStats } from '../lab.models';

interface BookSheet {
  book: LabBook;
  author: LabAuthor;
  stats: LabStats;
}

@Component({
  selector: 'app-combine-step',
  imports: [MatButtonModule, EventLogView],
  providers: [EventLog],
  template: `
    <div class="grid grid--2">
      <section class="panel">
        <h3 class="panel__title">Fiche d'un livre</h3>
        <button mat-flat-button (click)="loadSheet()">Charger</button>
        @if (sheet(); as s) {
          <p class="sheet">
            {{ s.book.title }}, de {{ s.author.firstName }} {{ s.author.lastName }} (un livre parmi
            {{ s.stats.bookCount }})
          </p>
        }
      </section>

      <section class="panel">
        <h3 class="panel__title">Liste filtrée</h3>
        @for (g of genres; track g) {
          <button mat-stroked-button (click)="genre$.next(g)">{{ g }}</button>
        }
        <button mat-stroked-button (click)="ascending$.next(!ascending$.value)">
          Inverser le tri
        </button>
        <ul class="books">
          @for (book of books(); track book.id) {
            <li>{{ book.title }} ({{ book.publicationYear }})</li>
          } @empty {
            <li class="muted">Rien à afficher</li>
          }
        </ul>
      </section>
      <app-event-log />
    </div>
  `,
})
export class CombineStep {
  private readonly api = inject(LabApi);
  private readonly log = inject(EventLog);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly genres = ['TOUS', 'ROMAN', 'POLICIER', 'SCIENCE_FICTION'];
  protected readonly genre$ = new BehaviorSubject('TOUS');
  protected readonly ascending$ = new BehaviorSubject(true); // servira dans l'exercice

  protected readonly sheet = signal<BookSheet | null>(null);
  protected readonly books = signal<LabBook[]>([]);

  constructor() {
    const allBooks$ = this.api.searchBooks('');

    // ▼ liste
    forkJoin([allBooks$, this.genre$])
      .pipe(
        map(([books, genre]) => books.filter((b) => genre === 'TOUS' || b.genre === genre)),
        takeUntilDestroyed(),
      )
      .subscribe((books) => this.books.set(books));
    // ▲ liste
  }

  loadSheet(): void {
    this.log.add('Début');
    // ▼ fiche
    this.api.getBook(5).subscribe((book) => {
      this.api.getAuthor(book.authorId).subscribe((author) => {
        this.api.getStats().subscribe((stats) => {
          this.sheet.set({ book, author, stats });
          this.log.add('Fiche complète');
        });
      });
    });
    // ▲ fiche
  }
}
```

```ts
// + AJOUTE dans src/app/features/rxjs-lab/rxjs-lab.steps.ts, dans LAB_STEPS
  {
    path: 'combiner',
    label: '4. Combiner',
    loadComponent: () => import('./steps/combine-step').then((m) => m.CombineStep),
  },
```

## Observe

1. **La fiche** met environ 1,7 seconde : 500 + 500 + 700 ms, tout à la suite. Trois `subscribe`
   imbriqués, aucune gestion d'erreur possible en un seul endroit : c'est le *callback hell*.
2. **La liste** reste vide, sans aucune erreur. `forkJoin` attend que **chaque** source se
   **termine**. L'appel HTTP se termine, mais un `BehaviorSubject` jamais.

## Corrige

La fiche : l'auteur dépend du livre, donc `switchMap`. Les statistiques ne dépendent de rien, donc
elles partent en parallèle.

```ts
// ▼ REMPLACE (fiche) dans src/app/features/rxjs-lab/steps/combine-step.ts
    const bookAndAuthor$ = this.api
      .getBook(5)
      .pipe(
        switchMap((book) =>
          this.api.getAuthor(book.authorId).pipe(map((author) => ({ book, author }))),
        ),
      );

    forkJoin({ main: bookAndAuthor$, stats: this.api.getStats() })
      .pipe(
        map(({ main, stats }) => ({ ...main, stats })),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((sheet) => {
        this.sheet.set(sheet);
        this.log.add('Fiche complète');
      });
```

La fiche arrive maintenant en 1 seconde environ. Passer un **objet** à `forkJoin` évite de se tromper
dans l'ordre des résultats.

La liste : `combineLatest` émet dès que chaque source a donné au moins une valeur, puis à chaque
changement.

```ts
// ▼ REMPLACE (liste) dans src/app/features/rxjs-lab/steps/combine-step.ts
    combineLatest([allBooks$, this.genre$])
      .pipe(
        map(([books, genre]) => books.filter((b) => genre === 'TOUS' || b.genre === genre)),
        takeUntilDestroyed(),
      )
      .subscribe((books) => this.books.set(books));
```

Change de genre : la liste se met à jour **sans nouvelle requête**.

> **Pièges de `forkJoin`** : si une seule source échoue, tout échoue (mets un `catchError` sur la
> source facultative). Si une source se termine sans rien émettre, il se termine sans rien émettre.

> **Angular moderne** : pour combiner des *états* comme ici, un `computed()` qui lit deux signals est
> plus simple. Garde `combineLatest` quand tes sources sont déjà des flux.

## 🎯 À toi

Branche le bouton « Inverser le tri » : trie la liste par année selon `ascending$`.

<details>
<summary>Solution</summary>

```ts
// ▼ REMPLACE (liste) dans src/app/features/rxjs-lab/steps/combine-step.ts
    combineLatest([allBooks$, this.genre$, this.ascending$])
      .pipe(
        map(([books, genre, ascending]) =>
          books
            .filter((b) => genre === 'TOUS' || b.genre === genre)
            .sort((a, b) => (a.publicationYear - b.publicationYear) * (ascending ? 1 : -1)),
        ),
        takeUntilDestroyed(),
      )
      .subscribe((books) => this.books.set(books));
```

`filter` crée un nouveau tableau, donc `sort` ne modifie pas la liste d'origine.

</details>

[Étape suivante : gérer les pannes](05-erreurs.md)
