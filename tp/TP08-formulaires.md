# Exercice 8 · Formulaires avancés, puis vers Spring Boot

**Durée** : 2 h 30 · **Branche** : `ex-08`

## 🎯 Objectifs

- Construire un formulaire dans un dialogue avec validation métier.
- Écrire un validateur asynchrone réutilisable.
- Préparer le passage à un vrai backend Spring Boot.

## 📖 À lire d'abord

`shared/forms/`, `features/books/book-form/`, `features/members/member-form/`,
`features/authors/author-form-dialog/`.

## 🪜 Étapes

1. **Prolonger un emprunt** : dans la liste des emprunts, ajoute un bouton « Prolonger » qui
   ouvre un dialogue avec un datepicker. Règles : nouvelle date après l'ancienne, 30 jours de
   plus au maximum, impossible si l'emprunt est en retard. Le dialogue renvoie la date ;
   l'appelant fait le `PATCH`.
2. **E-mail unique** : réutilise `LibraryValidators.uniqueValue` dans `MemberForm` pour
   l'e-mail (`GET /api/members?email=...`). Affiche un spinner pendant la vérification.
3. Rends le bouton « Enregistrer » du formulaire membre inactif tant que le formulaire est
   `PENDING` (attention au zoneless : il faut un signal, regarde `isbnPending` dans `book-form.ts`).
4. **Vers Spring Boot** : liste dans `NOTES.md` ce qui changerait avec un vrai backend :
   format de pagination (`Page<T>` de Spring Data vs `X-Total-Count`), erreurs de validation
   (`400` avec détail des champs), transaction pour la création d'un emprunt
   (voir `loan.service.ts`), authentification (le rôle viendrait d'un JWT).

## ✅ Critères de réussite

- Les règles de prolongation sont testées dans un fichier `.spec.ts`.
- Saisir l'e-mail d'un membre existant affiche « Cette valeur est déjà utilisée ».
