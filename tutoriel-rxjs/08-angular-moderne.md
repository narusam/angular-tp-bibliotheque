# Étape 8 · RxJS et signals ensemble

[Étape précédente](07-temps-reel.md) · [Sommaire](README.md)

## L'idée

Dans Angular 22, tu écriras souvent moins de RxJS qu'avant, mais tu en liras toujours.

| Besoin | Outil |
|---|---|
| Lire un flux dans un template | `toSignal(flux$)` |
| Appliquer `debounceTime` à un signal | `toObservable(signal)` |
| Charger des données quand un signal change | `httpResource` |
| Pareil, mais avec un Observable et des opérateurs | `rxResource` |
| Enregistrer (`POST`, `PUT`, `DELETE`) | `HttpClient`, pas une resource |

`httpResource` et `rxResource` sont stables depuis Angular 22. Tu verras encore des articles qui les
disent expérimentales : c'était vrai avant.

## Le code piège

On refait la recherche de l'étape 2, avec une resource.

```ts
// src/app/features/rxjs-lab/steps/modern-step.ts
import { httpResource } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { rxResource, toObservable, toSignal } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { debounceTime, distinctUntilChanged, map } from 'rxjs';
import { LAB_URL, LabApi } from '../lab-api.service';
import { LabAuthor } from '../lab.models';

@Component({
  selector: 'app-modern-step',
  imports: [MatButtonModule, MatFormFieldModule, MatInputModule],
  template: `
    <section class="panel">
      <mat-form-field>
        <mat-label>Titre du livre</mat-label>
        <input matInput #field [value]="query()" (input)="query.set(field.value)" />
      </mat-form-field>
      <button mat-stroked-button (click)="books.reload()">Recharger</button>

      @if (books.isLoading()) {
        <p class="loading">Chargement...</p>
      }
      <ul>
        @for (book of rows(); track book.id) {
          <li>{{ book.label }}</li>
        }
      </ul>
      @if (books.error()) {
        <p class="failure">Recherche impossible. Réessaie avec « Recharger ».</p>
      }
    </section>
  `,
})
export class ModernStep {
  private readonly api = inject(LabApi);

  protected readonly query = signal('');

  // ▼ recherche
  protected readonly books = rxResource({
    params: () => this.query(),
    stream: ({ params }) => this.api.searchBooks(params),
  });
  // ▲ recherche

  // ▼ lignes
  protected readonly rows = computed(() =>
    (this.books.value() ?? []).map((book) => ({ id: book.id, label: book.title })),
  );
  // ▲ lignes
}
```

```ts
// + AJOUTE dans src/app/features/rxjs-lab/rxjs-lab.steps.ts, dans LAB_STEPS
  {
    path: 'moderne',
    label: '8. Angular moderne',
    loadComponent: () => import('./steps/modern-step').then((m) => m.ModernStep),
  },
```

## Observe

1. Tape « lune » vite. Quatre requêtes partent, mais les trois premières sont **annulées** : une
   resource se comporte comme `switchMap`. Pas d'écran menteur, sans rien écrire.
2. Il manque encore le `debounceTime`.
3. ⚠️ **Le piège** : arrête Spring Boot et change la recherche. Au lieu du message prévu, la console
   affiche une erreur. Quand une resource est en échec, lire `value()` **lance une exception**.

## Corrige

Pour le délai, on fait un aller-retour par RxJS : signal → flux → signal.

```ts
// ▼ REMPLACE (recherche) dans src/app/features/rxjs-lab/steps/modern-step.ts
  private readonly debouncedQuery = toSignal(
    toObservable(this.query).pipe(
      debounceTime(300),
      map((text) => text.trim()),
      distinctUntilChanged(),
    ),
    { initialValue: '' },
  );

  protected readonly books = rxResource({
    params: () => this.debouncedQuery(),
    stream: ({ params }) => this.api.searchBooks(params),
  });
```

Pour l'erreur, on vérifie `hasValue()` avant de lire `value()` :

```ts
// ▼ REMPLACE (lignes) dans src/app/features/rxjs-lab/steps/modern-step.ts
  protected readonly rows = computed(() => {
    const books = this.books.hasValue() ? this.books.value() : [];
    return books.map((book) => ({ id: book.id, label: book.title }));
  });
```

Une seule requête, et le message d'erreur s'affiche. Relance Spring Boot puis clique sur
« Recharger ».

## `toSignal` : trois choses à savoir

- Il s'abonne **tout de suite** et se désabonne à la destruction du composant.
- Sans `initialValue`, le type est `T | undefined` : le flux n'a peut-être encore rien émis.
- Si le flux échoue, lire le signal **lance** l'erreur. Mets un `catchError` avant.

## 🎯 À toi

Affiche « titre, de prénom nom » au lieu du titre seul. Charge les auteurs avec `httpResource` et
l'adresse `/api/lab/authors`, puis combine les deux dans `rows`. Pas besoin de `forkJoin` ni de
`combineLatest`. Tu peux coller les deux morceaux dans le bloc « lignes ».

<details>
<summary>Solution</summary>

```ts
// ▼ REMPLACE (lignes) dans src/app/features/rxjs-lab/steps/modern-step.ts
  // `httpResource` prend directement l'URL et passe par HttpClient (donc par les intercepteurs).
  private readonly authors = httpResource<LabAuthor[]>(() => `${LAB_URL}/authors`);

  protected readonly rows = computed(() => {
    const books = this.books.hasValue() ? this.books.value() : [];
    const authors = this.authors.hasValue() ? this.authors.value() : [];
    return books.map((book) => {
      const author = authors.find((a) => a.id === book.authorId);
      const label = author ? `${book.title}, de ${author.firstName} ${author.lastName}` : book.title;
      return { id: book.id, label };
    });
  });
```

`computed` joue ici le rôle de `combineLatest` : il se recalcule quand l'une des deux resources
change. Les titres s'affichent d'abord, les noms arrivent ensuite.

</details>

## Et maintenant ?

Relis l'[aide-mémoire](README.md#aide-mémoire) et explique chaque ligne à voix haute, avec l'étape où
tu l'as vue. Ensuite, reconnais ces techniques dans l'application :

- `features/books/book-filters/book-filters.ts` et `book-list.ts` : la recherche de l'étape 2 ;
- `core/api/loan.service.ts` : des appels enchaînés avec `switchMap` ;
- `core/http/loading.interceptor.ts` : `finalize`.

Pour aller plus loin, fais l'exercice [HTTP et RxJS](../tp/TP06-http-rxjs.md).
