# Exercice 1 · Lire le code et manipuler les signals

**Durée** : 1 h 30 · **Branche** : `ex-01`

## 🎯 Objectifs

- Savoir expliquer comment l'application démarre et s'organise.
- Lire un flux de données à base de `signal` / `computed`.
- Ajouter un indicateur calculé au tableau de bord.

## 📖 À lire d'abord

`src/main.ts`, `src/app/app.config.ts`, `src/app/app.routes.ts`,
`src/app/features/dashboard/dashboard.ts`, `src/app/shared/components/stat-card/stat-card.ts`.

## 🪜 Étapes

1. Dans un fichier `NOTES.md`, explique en une phrase chacun : `bootstrapApplication`,
   `provideRouter(..., withComponentInputBinding())`, `provideHttpClient(withInterceptors(...))`,
   `provideAppInitializer`. Pourquoi l'application n'a-t-elle pas besoin de zone.js ?
2. Dans `dashboard.ts`, ajoute au `computed` `stats` le nombre de **livres indisponibles**
   (`availableCopies === 0`), puis affiche-le dans une 5e `<app-stat-card>` avec le ton `danger`.
3. Ajoute un `computed` `averagePages` (nombre moyen de pages du catalogue, arrondi) et
   affiche-le comme `hint` de la carte « Livres au catalogue ».
4. Ajoute à `StatCard` un input optionnel `trend` (`'up' | 'down' | null`) qui affiche une
   petite flèche colorée à côté de la valeur.

## ✅ Critères de réussite

- Les nouvelles valeurs s'affichent et sont cohérentes avec `/api/books`.
- Aucun `subscribe` ajouté : tout est dérivé avec `computed`.
- `npm test -- --watch=false` et `npm run build` passent.

<details><summary>💡 Indice</summary>
`computed` relit automatiquement `this.data()` : il suffit d'ajouter une propriété à l'objet
renvoyé par `stats`. Pour `trend`, pense à `input<'up' | 'down' | null>(null)`.
</details>
