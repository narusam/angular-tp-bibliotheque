# TP 4 · Routing et navigation

**Durée indicative** : 2 h 30 · **Prérequis** : TP 3 · **Branche** : `tp-04`

## 🎯 Objectifs

- Naviguer entre plusieurs pages, par lien et par code.
- Charger les fonctionnalités en **lazy loading**.
- Lire des paramètres de route et de query string, idéalement comme des **inputs**.
- Protéger une route avec un **guard fonctionnel**.

## 📚 Notions

`routerLink`, `routerLinkActive`, `Router.navigate`, `loadComponent`, `loadChildren`,
routes enfants, `:id`, `queryParams`, `withComponentInputBinding()`, `CanActivateFn`,
`UrlTree`, `title` de route, `redirectTo`.

## 🚦 Point de départ

Pages `home`, `books` (liste) et `not-found` des TP précédents.

## 🪜 Étapes

1. **Menu** : dans l'en-tête, des liens Accueil / Livres / Auteurs / Emprunts avec
   `routerLink` et une classe active via `routerLinkActive`.
2. **Lazy loading** : crée `features/books/books.routes.ts` exportant les routes du domaine
   livres, chargé depuis `app.routes.ts` avec `loadChildren`. Fais de même pour `authors`
   et `loans` avec des pages vides pour l'instant. Vérifie dans l'onglet Réseau du
   navigateur que les chunks se chargent à la demande.
3. **Détail** : route `/books/:id` vers `BookDetailPage`. Active `withComponentInputBinding()`
   et récupère l'id avec `id = input.required<string>()`. Pour l'instant, cherche le livre
   dans `MOCK_BOOKS`.
4. **Navigation par code** : un clic sur une `BookCard` ouvre le détail. Un bouton
   « Retour à la liste » utilise `Router`.
5. **Query params** : sur `/books?genre=ROMAN`, la liste est filtrée. Le filtre (TP 3) met
   à jour l'URL quand il change.
6. **Guard** : crée `core/auth/auth.service.ts` (un simple signal `isLoggedIn` et des
   méthodes `login()` / `logout()`, pas de vrai backend) et `core/auth/auth.guard.ts`
   (`CanActivateFn`). La route `/loans` n'est accessible qu'une fois connecté, sinon
   redirection vers `/login?returnUrl=/loans`. Crée la page `login` qui renvoie vers
   `returnUrl` après connexion.
7. **Titres** : chaque route a un `title` ; vérifie l'onglet du navigateur.

## 💡 Indices

<details><summary>Le guard redirige, mais comment ?</summary>

Un guard fonctionnel peut renvoyer `true`, `false`, ou un `UrlTree`. Regarde
`inject(Router).createUrlTree([...], { queryParams: ... })`.
</details>

<details><summary>L'input `id` reste undefined</summary>

`withComponentInputBinding()` se passe à `provideRouter(routes, ...)` dans `app.config.ts`,
et le nom de l'input doit être **exactement** celui du paramètre de route.
</details>

## ✅ Critères de réussite

- [ ] `npm run build` montre des « lazy chunk files » pour books, authors, loans.
- [ ] Rafraîchir `/books/3` affiche bien le livre 3.
- [ ] `/loans` sans être connecté renvoie vers `/login`, puis revient sur `/loans`.
- [ ] Aucune souscription manuelle à `ActivatedRoute` n'est nécessaire.
