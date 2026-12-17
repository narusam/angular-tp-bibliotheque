# TP 2 · Composants : liste et carte de livre

**Durée indicative** : 2 h · **Branche** : `tp-02` · **Prérequis** : TP 1

## 🎯 Objectifs

- Découper une page en composants « conteneur » et « présentation ».
- Passer des données avec `input()` et remonter des événements avec `output()`.
- Utiliser `@if`, `@for` (avec `track`), `@empty` et `@switch`.
- Projeter du contenu avec `<ng-content>`.

## 📚 Notions

`input()`, `input.required()`, `output()`, `computed` dérivé d'un input, control flow,
content projection (simple et multi-slot avec `select`), pipes intégrés.

## 🚦 Point de départ

Pas encore de HTTP : pour ce TP, copie 4 ou 5 livres de `db.seed.json` dans un tableau
constant `MOCK_BOOKS` (fichier `features/books/mock-books.ts`). Il disparaîtra au TP 6.

## 🪜 Étapes

1. **BookListPage** (`features/books/book-list-page`) : page qui détient le tableau de livres
   dans un signal et affiche un `<app-book-card>` par livre. Route : `/books`.
2. **BookCard** (`features/books/book-card`) : composant de présentation.
   - `book = input.required<Book>()`
   - affiche titre, année, genre et nombre d'exemplaires disponibles ;
   - un `computed` `isAvailable` qui pilote un badge « Disponible » / « Indisponible ».
3. **Remonter un événement** : un bouton « ⭐ Favori » dans la carte émet
   `favoriteToggled` (un `output<Book>()`). La page tient un signal `favoriteIds` et l'affiche
   en haut : « 3 favoris ».
4. **Control flow** : `@for` avec `track book.id`, un bloc `@empty` « Aucun livre », un
   `@switch` sur le genre pour afficher une icône différente.
5. **Composant partagé** : crée `shared/ui/card` qui ne fait qu'encadrer son contenu avec
   `<ng-content>`. Ajoute un slot nommé pour l'en-tête (`<ng-content select="[card-title]">`).
   Utilise-le dans `BookCard`.
6. **Pipes** : affiche le titre en `uppercase` et crée un pipe `shared/pipes/genre-label`
   qui transforme `'SCIENCE_FICTION'` en « Science-fiction ».

## 💡 Indices

<details><summary>input() vs @Input()</summary>

`input()` renvoie un **signal en lecture seule** : dans le template tu écris `book().title`.
C'est ce qui permet de l'utiliser dans un `computed`.
</details>

<details><summary>Pourquoi `track` est obligatoire ?</summary>

Angular s'en sert pour savoir quels éléments DOM réutiliser quand la liste change. Avec
`track $index`, que se passerait-il si tu tries la liste ?
</details>

## ✅ Critères de réussite

- [ ] `BookCard` ne connaît ni la page ni un service : seulement ses inputs/outputs.
- [ ] Aucun `@Input()` / `@Output()` décorateur : uniquement les fonctions signals.
- [ ] Le compteur de favoris se met à jour sans rechargement.
- [ ] Tu sais expliquer « smart component » vs « presentational component ».

## 🚀 Pour aller plus loin

Remplace le bouton favori par un `model<boolean>()` `favorite` et utilise le two-way binding
`[(favorite)]`. Compare les deux approches.
