# TP 6 · HTTP et RxJS : parler à l'API

**Durée indicative** : 3 h · **Prérequis** : TP 5 · **Branche** : `tp-06`

## 🎯 Objectifs

- Créer des services d'accès aux données typés avec `HttpClient`.
- Supprimer définitivement `MOCK_BOOKS`.
- Construire une **recherche réactive** (debounce, annulation des requêtes précédentes).
- Combiner plusieurs flux et gérer les erreurs.
- Écrire un **intercepteur** fonctionnel.

## 📚 Notions

`provideHttpClient(withInterceptors([...]))`, `HttpClient.get<T>`, `HttpParams`,
`Observable` froid, `pipe`, `map`, `filter`, `debounceTime`, `distinctUntilChanged`,
`switchMap` (vs `mergeMap` / `concatMap` / `exhaustMap`), `combineLatest`, `forkJoin`,
`catchError`, `retry`, `finalize`, `HttpInterceptorFn`.

## 🚦 Point de départ

API sur `/api` (proxy vers json-server). Rappels utiles :
`GET /api/books?q=lune`, `GET /api/books?genre=ROMAN`, `GET /api/books?_page=1&_limit=5`,
`GET /api/authors/1?_embed=books`, `GET /api/loans?_expand=book&_expand=member`.

## 🪜 Étapes

1. **Services** : `core/services/book.service.ts` avec `getAll(filters)`, `getById(id)`,
   `create(book)`, `update(book)`, `delete(id)`. Idem en plus simple pour `AuthorService`
   et `LoanService`. Les filtres passent par `HttpParams`, pas par concaténation de chaînes.
2. **Liste branchée** : `BookListPage` charge les livres depuis l'API. Supprime `MOCK_BOOKS`.
3. **Recherche** : un champ de recherche dont la valeur passe par
   `debounceTime(300)` → `distinctUntilChanged()` → `switchMap(term => service.search(term))`.
   Ouvre l'onglet Réseau et tape vite : combien de requêtes partent ? Remplace `switchMap`
   par `mergeMap` et observe la différence (résultats dans le désordre ?).
4. **Combiner** : page `authors/:id` qui affiche l'auteur et ses livres. Fais-le une fois
   avec `forkJoin` (deux appels parallèles), une fois avec `_embed=books`.
5. **Tableau de bord** : sur l'accueil, `combineLatest` de livres + emprunts pour afficher
   « N livres, M emprunts en cours, K en retard ».
6. **Erreurs** : coupe l'API (`Ctrl+C` sur json-server). La page doit afficher un message
   clair au lieu de planter. Ajoute un `retry(2)` et observe.
7. **Intercepteurs** :
   - `loading.interceptor.ts` : alimente un signal global `pendingRequests` (utilise
     `finalize`) et affiche un spinner dans l'en-tête ;
   - `error.interceptor.ts` : transforme les erreurs HTTP en message lisible (404, 500,
     serveur injoignable) et les affiche dans une zone de notification.

## 💡 Indices

<details><summary>Où mettre le champ de recherche réactif ?</summary>

Un `FormControl` expose `valueChanges` (un Observable). Avec un signal, regarde
`toObservable()` (on l'approfondit au TP 7).
</details>

<details><summary>Mon catchError arrête toute la recherche</summary>

Si `catchError` est placé **après** `switchMap`, une erreur termine le flux principal.
Où faut-il le placer pour que la recherche continue après une erreur ?
</details>

## ✅ Critères de réussite

- [ ] Aucun `any`, tous les appels sont typés.
- [ ] Taper « la lu » rapidement ne déclenche qu'une requête.
- [ ] L'application ne casse pas quand l'API est arrêtée.
- [ ] Tu sais expliquer pourquoi un `http.get()` sans `subscribe` ne fait aucun appel.
