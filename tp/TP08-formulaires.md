# TP 8 · Formulaires réactifs et finalisation

**Durée indicative** : 3 h · **Prérequis** : TP 7 · **Branche** : `tp-08`

## 🎯 Objectifs

- Créer et éditer un livre avec un formulaire réactif **typé**.
- Écrire des validateurs synchrones, asynchrones et de groupe.
- Protéger contre la perte de données avec un guard `canDeactivate`.
- Enregistrer un emprunt (règle métier : exemplaires disponibles).
- Préparer le passage à un vrai backend Spring Boot.

## 📚 Notions

`FormGroup`, `FormControl`, `FormArray`, `NonNullableFormBuilder`, `Validators`,
`ValidatorFn`, `AsyncValidatorFn`, `getRawValue()`, `CanDeactivateFn`,
`ReactiveFormsModule`, gestion de `dirty` / `touched`, bonus : Signal Forms.

## 🚦 Point de départ

Services HTTP (TP 6), routes protégées (TP 4).

## 🪜 Étapes

1. **Création** : route `/books/new` vers `BookFormPage`. Formulaire construit avec
   `inject(NonNullableFormBuilder)` : titre, ISBN, année, genre (select), pages, exemplaires,
   auteur (select alimenté par `AuthorService`), résumé.
2. **Validation** : `required`, `min`, `max`, `pattern` pour l'ISBN. Affiche les messages
   d'erreur sous chaque champ **seulement** après que l'utilisateur l'a touché. Le bouton
   « Enregistrer » est désactivé tant que le formulaire est invalide.
3. **Validateurs perso** :
   - `notInFuture` : l'année ne peut pas dépasser l'année courante ;
   - validateur **de groupe** : `availableCopies <= totalCopies` ;
   - validateur **asynchrone** : l'ISBN n'existe pas déjà (`GET /api/books?isbn=...`).
4. **Édition** : `/books/:id/edit` réutilise le même composant, préremplit le formulaire
   (resolver du TP 5) et fait un `PUT` au lieu d'un `POST`.
5. **canDeactivate** : quitter un formulaire modifié et non enregistré demande confirmation.
6. **Emprunt** : sur le détail d'un livre, un formulaire « Emprunter » (choix du membre, date
   de retour prévue). Refuse l'emprunt si `availableCopies === 0` et met à jour le stock.
7. **Vers Spring Boot** : écris dans `NOTES.md` ce qu'il faudra changer pour brancher une
   vraie API (URL du proxy, format des erreurs Spring, pagination `Page<T>` avec `content`,
   `totalElements`, authentification). Si tout est bien isolé dans les services, seule une
   petite partie du code doit bouger.

## 💡 Indices

<details><summary>Typage du formulaire</summary>

Avec `NonNullableFormBuilder`, `form.getRawValue()` est déjà typé. Évite `form.value` si tu
veux tous les champs, y compris désactivés. Pourquoi ?
</details>

<details><summary>Le validateur asynchrone appelle l'API à chaque touche</summary>

Un `AsyncValidatorFn` renvoie un Observable : tu peux y appliquer `timer(400)` + `switchMap`,
et choisir `updateOn: 'blur'` sur ce champ.
</details>

## ✅ Critères de réussite

- [ ] Créer, modifier et supprimer un livre fonctionne et persiste dans `mock-api/db.json`.
- [ ] Aucun `any`, aucun `!` (non-null assertion) pour contourner le typage.
- [ ] Impossible d'emprunter un livre sans exemplaire disponible.
- [ ] `npm run api:reset` remet les données de départ.

## 🚀 Pour aller plus loin

Refais le formulaire de création avec les **Signal Forms** (`@angular/forms/signals`,
vérifie leur statut dans la doc de ta version) et compare avec les formulaires réactifs.
