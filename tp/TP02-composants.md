# Exercice 2 · Composants : une vue « cartes » pour les livres

**Durée** : 2 h · **Branche** : `ex-02`

## 🎯 Objectifs

- Créer un composant de présentation réutilisable avec `input()` / `output()`.
- Utiliser la projection de contenu (`ng-content` avec `select`).
- Basculer entre deux vues avec le control flow (`@if`, `@for`, `@switch`).

## 📖 À lire d'abord

`features/books/book-list/`, `shared/components/page-header/page-header.ts`,
`shared/components/empty-state/empty-state.ts`.

## 🪜 Étapes

1. Génère `shared/components/book-card` : il reçoit un `book` (`input.required<Book>()`) et
   affiche titre, auteur (pipe `fullName`), genre (pipe `genreLabel`) et disponibilité.
2. Ajoute un output `open` émis au clic sur la carte, et une zone `<ng-content select="[actions]" />`
   pour que le parent y place ses propres boutons.
3. Dans `BookList`, ajoute un signal `view = signal<'table' | 'cards'>('table')` et un
   `mat-button-toggle-group` dans l'en-tête pour basculer. Utilise `@switch (view())`.
4. En vue cartes, affiche une grille de `<app-book-card>` avec le bouton « liste de lecture »
   projeté dans `[actions]`. La pagination doit continuer à fonctionner.
5. Mémorise le choix de vue dans le `localStorage` (indice : un `effect`, comme `ThemeService`).

## ✅ Critères de réussite

- `BookCard` n'injecte aucun service : il ne fait qu'afficher et émettre.
- Le `@for` a un `track book.id`.
- La vue choisie est conservée après un rechargement.

<details><summary>💡 Indice</summary>
Pour que le clic sur un bouton projeté n'ouvre pas aussi la fiche, regarde comment
`book-list.ts` utilise `event.stopPropagation()`.
</details>
