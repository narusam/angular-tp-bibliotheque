# TP 1 · Setup moderne et structure du projet

**Durée indicative** : 1 h 30 · **Branche** : `tp-01`

## 🎯 Objectifs

- Comprendre comment démarre une application Angular standalone (`main.ts`, `app.config.ts`).
- Organiser le code en `core/`, `shared/` et `features/`.
- Créer ses premiers composants avec la CLI et une première route.
- Manipuler les signals de base : `signal`, `computed`, `set`, `update`.

## 📚 Notions

`bootstrapApplication`, `ApplicationConfig`, composant standalone, `ng generate`,
`provideRouter`, `signal()`, `computed()`, application zoneless, OnPush par défaut.

## 🚦 Point de départ

Le squelette fourni : `App` affiche un en-tête, un message de bienvenue et un
`<router-outlet />`. Les routes sont vides. Lance `npm run dev` et vérifie que
http://localhost:4200 et http://localhost:3000/api/books répondent.

## 🪜 Étapes

1. **Explorer** : lis `src/main.ts`, `src/app/app.config.ts` et `src/app/app.ts`. Écris en
   deux phrases (dans un commentaire ou un fichier `NOTES.md`) ce que fait chacun.
2. **Structurer** : crée les dossiers suivants.
   ```
   src/app/
     core/        → services globaux, modèles, intercepteurs, guards (singletons)
       models/
     shared/      → composants/pipes réutilisables, sans logique métier
     features/    → une sous-dossier par fonctionnalité : home, books, authors, loans
   ```
3. **Modèles** : en t'appuyant sur `mock-api/db.seed.json`, crée dans `core/models/` les
   interfaces TypeScript `Book`, `Author`, `Member`, `Loan`. Le genre et le statut d'un emprunt
   sont des **types union** (`'ROMAN' | 'CONTE' | ...`), pas des `string`.
4. **Page d'accueil** : génère `features/home/home-page` avec la CLI et déclare-la sur la
   route `''`. Déplace le message de bienvenue de `App` vers cette page et supprime le signal
   `showWelcome`.
5. **Signals** : dans `HomePage`, crée un signal `visitCount` et un bouton « J'ai lu un
   livre » qui l'incrémente avec `update()`. Ajoute un `computed` qui affiche « débutant »,
   « lecteur » ou « bibliophile » selon la valeur.
6. **Page 404** : crée `features/not-found` et la route `'**'`.

## 💡 Indices

<details><summary>Générer un composant au bon endroit</summary>

`ng g c features/home/home-page` crée le dossier et les 4 fichiers. Regarde l'option
`--skip-tests` si tu ne veux pas le fichier `.spec.ts`… mais garde-le pour l'instant.
</details>

<details><summary>Le computed ne se met pas à jour ?</summary>

Un `computed` ne se recalcule que si tu **lis** un signal à l'intérieur (`this.visitCount()`
avec les parenthèses). Lire `this.visitCount` sans parenthèses ne crée pas de dépendance.
</details>

## ✅ Critères de réussite

- [ ] `npm run build` passe sans erreur ni warning.
- [ ] `/` affiche la page d'accueil, `/nimporte-quoi` affiche la 404.
- [ ] Les 4 interfaces sont typées sans `any`.
- [ ] Tu sais expliquer la différence entre `set()` et `update()`.

## 🚀 Pour aller plus loin

Lis la page « Zoneless » de la doc Angular et explique pourquoi un `setTimeout` qui modifie
une propriété classique (pas un signal) ne met plus la vue à jour.
