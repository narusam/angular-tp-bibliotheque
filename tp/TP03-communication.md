# Exercice 3 · Communication : noter les livres

**Durée** : 2 h · **Branche** : `ex-03`

## 🎯 Objectifs

- Écrire un composant à liaison bidirectionnelle avec `model()`.
- Partager un état entre des composants éloignés avec un service à signals.
- Comparer service à signals et `BehaviorSubject`.

## 📖 À lire d'abord

`features/lab/` (toutes les démos), `core/services/reading-list.service.ts`.

## 🪜 Étapes

1. Crée `shared/components/star-rating` avec `readonly value = model(0)` : 5 étoiles
   cliquables (`star` / `star_border`). Un input `readonly = input(false)` désactive le clic.
2. Crée `core/services/rating.service.ts` (`providedIn: 'root'`) qui stocke les notes dans un
   `signal<Record<number, number>>` persisté en `localStorage`, avec `rate(bookId, note)` et
   `ratingOf(bookId)`.
3. Dans la fiche livre, affiche `<app-star-rating [(value)]="..." />` lié à la note du livre.
   Indice : `linkedSignal` initialisé depuis le service, et un `effect` ou un `(valueChange)`
   pour enregistrer.
4. Dans la liste des livres, ajoute une colonne « Note » en lecture seule.
5. Bonus : réécris `RatingService` avec un `BehaviorSubject` et compare dans `NOTES.md`
   (lecture de la valeur courante, abonnement, nettoyage).

## ✅ Critères de réussite

- Noter un livre dans la fiche met à jour la colonne de la liste sans recharger.
- Le composant `StarRating` ne connaît pas `RatingService`.
- Tu sais expliquer la différence entre `[value]` + `(valueChange)` et `[(value)]`.
