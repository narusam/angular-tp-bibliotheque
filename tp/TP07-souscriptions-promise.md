# Exercice 7 · Souscriptions, Promise et Observable

**Durée** : 1 h 30 · **Branche** : `ex-07`

## 🎯 Objectifs

- Reconnaître et corriger une fuite de souscription.
- Choisir entre Promise et Observable.
- Utiliser `async/await` avec `firstValueFrom`.

## 📖 À lire d'abord

`core/services/confirm.service.ts`, `features/members/member-list/member-list.ts`
(`takeUntilDestroyed`), `features/lab/stopwatch.ts` (`DestroyRef`).

## 🪜 Étapes

1. **Chasse à la fuite** : dans `Shell`, la souscription à `router.events` n'est pas
   nettoyée. Pourquoi est-ce acceptable ici ? Ajoute quand même `takeUntilDestroyed()` et
   explique où il doit être placé.
2. Crée volontairement une fuite : dans `BookDetail`, souscris à `interval(1000)` sans
   nettoyage et logge dans la console. Navigue entre plusieurs fiches. Que vois-tu ? Corrige
   avec trois techniques différentes (`takeUntilDestroyed`, `toSignal`, pipe `async`).
3. Ajoute un bouton « Exporter en CSV » dans la liste des emprunts : une méthode
   `async exportCsv()` qui fait `await firstValueFrom(loanService.getAll())`, construit le
   CSV et le télécharge (`Blob` + `URL.createObjectURL`).
4. Dans `NOTES.md`, fais un tableau Promise vs Observable : nombre de valeurs, annulation,
   paresseux ou non, opérateurs. Pour chaque endroit du projet qui utilise une Promise,
   justifie ce choix.

## ✅ Critères de réussite

- Plus aucun log après avoir quitté la fiche.
- L'export contient toutes les colonnes visibles, avec un en-tête.
