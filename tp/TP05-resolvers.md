# TP 5 · Resolvers : charger avant d'afficher

**Durée indicative** : 2 h · **Prérequis** : TP 4 · **Branche** : `tp-05`

> Ce TP commence à appeler la fausse API. Si tu n'as pas encore fait le TP 6, ajoute
> simplement `provideHttpClient()` dans `app.config.ts` et un `BookService` minimal avec
> une méthode `getById(id)` (le TP 6 l'enrichira).

## 🎯 Objectifs

- Comprendre le rôle d'un resolver et quand **ne pas** en utiliser.
- Écrire un `ResolveFn` qui précharge un livre avant d'ouvrir son détail.
- Gérer l'erreur (livre introuvable) par une redirection.
- Afficher un indicateur de navigation globale.

## 📚 Notions

`ResolveFn<T>`, `resolve: { book: bookResolver }`, récupération de la donnée comme input,
`RedirectCommand`, `catchError`, `EMPTY`, événements du `Router`
(`NavigationStart` / `NavigationEnd`), `runGuardsAndResolvers`.

## 🚦 Point de départ

La route `/books/:id` du TP 4. La fausse API a **500 ms de latence** : c'est voulu pour voir
le comportement des resolvers.

## 🪜 Étapes

1. **Observer le problème** : charge le livre dans `BookDetailPage` directement. Que voit-on
   pendant 500 ms ? Que se passe-t-il sur `/books/999` ?
2. **Resolver** : crée `features/books/book.resolver.ts` (`ResolveFn<Book>`) qui appelle
   `GET /api/books/:id?_expand=author`. Branche-le sur la route.
3. **Lire la donnée** : avec `withComponentInputBinding()`, la donnée résolue arrive dans un
   input du même nom que la clé : `book = input.required<Book>()`. Supprime l'ancien
   chargement du composant.
4. **Erreur** : si l'API répond 404, le resolver redirige vers `/not-found` (ou vers
   `/books` avec un message). Essaie avec `/books/999`.
5. **Indicateur global** : dans `App`, affiche une barre de chargement en haut de la page
   pendant les navigations (écoute `inject(Router).events`). Convertis le flux en signal.
6. **Réflexion** : ajoute un resolver sur la **liste** des livres, puis compare l'expérience
   avec un chargement dans le composant + squelette de chargement. Note dans `NOTES.md` quand
   tu choisirais l'un ou l'autre.

## 💡 Indices

<details><summary>Comment rediriger depuis un resolver ?</summary>

Dans un `catchError`, tu peux renvoyer `of(new RedirectCommand(router.parseUrl('/not-found')))`.
Regarde la doc de `RedirectCommand`. Avant, on renvoyait `EMPTY` et on naviguait à la
main : pourquoi c'était moins propre ?
</details>

<details><summary>Le resolver ne se relance pas quand je change d'id</summary>

Navigue de `/books/1` vers `/books/2` : le composant est réutilisé. Vérifie que la donnée
change bien (c'est le cas avec les inputs) et regarde l'option `runGuardsAndResolvers`.
</details>

## ✅ Critères de réussite

- [ ] Le détail ne s'affiche jamais « à moitié vide ».
- [ ] `/books/999` redirige proprement, sans erreur dans la console.
- [ ] Une barre de chargement apparaît pendant la résolution.
- [ ] Tu sais citer un inconvénient des resolvers (indice : l'utilisateur clique et… rien).
