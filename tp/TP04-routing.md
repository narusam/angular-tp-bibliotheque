# Exercice 4 · Routing : page membre et filtres dans l'URL

**Durée** : 2 h · **Branche** : `ex-04`

## 🎯 Objectifs

- Ajouter une route paramétrée lazy loadée.
- Synchroniser l'état d'une page avec les query params (URL partageable).
- Utiliser un guard `canMatch`.

## 📖 À lire d'abord

`app.routes.ts`, `features/members/members.routes.ts`, `features/books/book-list/book-list.ts`
(input `genre`), `core/guards/`.

## 🪜 Étapes

1. Crée `features/members/member-detail` et la route `/members/:id` (lazy). Réutilise
   `MemberSummary` à l'intérieur et ajoute un onglet « Historique complet ».
2. Dans le tiroir de `MemberList`, ajoute un lien « Ouvrir la fiche » vers cette route.
3. Dans `BookList`, quand les filtres ou la page changent, mets-les dans l'URL :
   `router.navigate([], { queryParams: {...}, queryParamsHandling: 'merge', replaceUrl: true })`.
   Ajoute les inputs `q`, `page` et `available` et initialise les filtres à partir d'eux.
4. Copie une URL filtrée, ouvre-la dans un nouvel onglet : les filtres doivent être restaurés.
5. Remplace `canActivateChild` de `members.routes.ts` par un guard `canMatch` et explique
   dans `NOTES.md` la différence (indice : que se passe-t-il pour le lazy loading ?).

## ✅ Critères de réussite

- Le bouton « Précédent » du navigateur ne crée pas un historique à chaque frappe.
- Une URL inconnue (`/members/999`) redirige proprement.
