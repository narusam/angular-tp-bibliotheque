# Exercice 6 · HTTP et RxJS

**Durée** : 2 h · **Branche** : `ex-06`

## 🎯 Objectifs

- Écrire un intercepteur fonctionnel.
- Gérer les erreurs réseau avec `retry`.
- Construire une recherche serveur réactive avec `debounceTime` + `switchMap`.

## 📖 À lire d'abord

`core/http/`, `core/api/book.service.ts`, `features/books/book-filters/book-filters.ts`,
`features/authors/author.store.ts`. Le [tutoriel RxJS](../tutoriel-rxjs/README.md) prépare bien à cet
exercice.

## 🪜 Étapes

1. Crée `core/http/request-id.interceptor.ts` qui ajoute l'en-tête `X-Request-Id`
   (`crypto.randomUUID()`) à chaque requête. Déclare-le dans `app.config.ts`, avant
   `mockApiInterceptor`. Les livres et auteurs sont mockés, donc absents de l'onglet Réseau :
   vérifie avec un `console.log(req.headers.get('X-Request-Id'))` dans `mock-api.interceptor.ts`.
2. Dans le même esprit, ajoute `retry({ count: 2, delay: 500 })` uniquement pour les requêtes
   `GET`. Teste en appelant `/api/lab/unstable` (Spring Boot lancé, voir
   [`tutoriel-rxjs/`](../tutoriel-rxjs/README.md)) : il échoue deux fois, puis réussit.
3. Dans `AuthorStore`, remplace le filtrage local par une recherche **serveur** (`?q=`) :
   `toObservable(this.search)` → `debounceTime(300)` → `distinctUntilChanged()` → `switchMap`.
4. Explique dans `NOTES.md` ce qui se passerait avec `mergeMap` au lieu de `switchMap`
   quand on tape vite (indice : l'ordre des réponses).

## ✅ Critères de réussite

- Une seule requête part quand on tape « hugo » rapidement.
- L'ordre des intercepteurs est justifié dans un commentaire.
