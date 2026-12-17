# Exercice 5 · Resolvers

**Durée** : 1 h 30 · **Branche** : `ex-05`

## 🎯 Objectifs

- Écrire un resolver qui combine plusieurs requêtes.
- Résoudre un titre d'onglet dynamique.
- Savoir quand **ne pas** utiliser de resolver.

## 📖 À lire d'abord

`features/books/book.resolvers.ts` (versions Observable et Promise),
`features/loans/loans.routes.ts` (`forkJoin`), `features/books/book-detail/book-detail.ts`.

## 🪜 Étapes

1. Pour la page membre de l'exercice 4, écris `memberDetailResolver` qui renvoie
   `{ member, loans }` avec `forkJoin`. En cas d'erreur : `RedirectCommand` vers `/members`.
2. Écris la même chose en version `async/await` avec `Promise.all` et `firstValueFrom`.
   Où dois-tu placer les `inject()` ?
3. Remplace le titre fixe « Fiche livre » par un `ResolveFn<string>` qui renvoie
   `« <titre> · Bibliothèque »` (propriété `title` de la route).
4. Dans `NOTES.md` : pourquoi l'historique des prêts de la fiche livre est-il chargé dans le
   composant et non par un resolver ? Donne un cas où un resolver serait une mauvaise idée.

## ✅ Critères de réussite

- La barre de progression s'affiche pendant la résolution, puis la page apparaît complète.
- `/books/999` et `/members/999` redirigent sans erreur dans la console.
