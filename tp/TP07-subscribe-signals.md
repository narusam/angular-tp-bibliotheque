# TP 7 · Souscriptions, nettoyage, Promise vs Observable

**Durée indicative** : 2 h 30 · **Prérequis** : TP 6 · **Branche** : `tp-07`

## 🎯 Objectifs

- Savoir quand un `subscribe` manuel est justifié, et quand l'éviter.
- Ne plus jamais laisser fuir une souscription.
- Faire le pont entre RxJS et signals (`toSignal`, `toObservable`).
- Comprendre Promise vs Observable et utiliser `firstValueFrom` / `async-await` à bon escient.

## 📚 Notions

`subscribe` / `Subscription.unsubscribe`, pipe `async`, `takeUntilDestroyed`,
`DestroyRef`, `toSignal` (options `initialValue`, `requireSync`), `toObservable`,
Observable chaud vs froid, `shareReplay`, `Promise`, `async/await`, `firstValueFrom`,
`lastValueFrom`, `resource()` / `httpResource()`.

## 🚦 Point de départ

Tes services HTTP du TP 6.

## 🪜 Étapes

1. **Provoquer une fuite** : crée un composant qui s'abonne à `interval(1000)` et logge
   dans la console. Navigue vers une autre page : les logs continuent ? Explique pourquoi.
2. **Trois façons de nettoyer** : corrige-le avec (a) `unsubscribe` dans `ngOnDestroy`,
   (b) `takeUntilDestroyed()`, (c) le pipe `async`. Garde la meilleure et note pourquoi.
3. **Audit** : recherche tous les `.subscribe(` de ton projet. Pour chacun : est-il
   nécessaire ? Est-il nettoyé ? Peut-il devenir un `toSignal` ou un `async` ?
4. **toSignal** : réécris `BookListPage` pour exposer `books = toSignal(...)` et supprimer
   tout `subscribe` du composant. Gère l'état de chargement.
5. **toObservable** : la recherche du TP 6 part d'un signal `searchTerm` converti avec
   `toObservable` puis `debounceTime` + `switchMap`, et revient en signal avec `toSignal`.
6. **Promise** :
   - écris une petite fonction `wait(ms)` qui renvoie une `Promise` et utilise-la avec `await` ;
   - dans `LoanService`, ajoute `async returnBook(loan)` qui fait deux appels **séquentiels**
     (`PATCH` de l'emprunt puis `PATCH` des exemplaires disponibles du livre) avec
     `await firstValueFrom(...)`. Compare avec la version `concatMap`.
   - Écris dans `NOTES.md` 4 différences entre Promise et Observable (eager/lazy, une ou
     plusieurs valeurs, annulation, opérateurs).
7. **Bonus Angular récent** : réécris le détail d'un auteur avec `httpResource()` et compare
   la quantité de code avec la version resolver.

## 💡 Indices

<details><summary>takeUntilDestroyed hors constructeur</summary>

Sans argument, il doit être appelé dans un **contexte d'injection** (constructeur ou
initialisation de champ). Ailleurs, passe-lui un `DestroyRef` obtenu avec `inject()`.
</details>

<details><summary>toSignal et la valeur initiale</summary>

Avant la réponse HTTP, le signal vaut `undefined`. Regarde l'option `initialValue` et ce
qu'elle change au type du signal.
</details>

## ✅ Critères de réussite

- [ ] Plus aucun `subscribe` non nettoyé dans le projet.
- [ ] Au moins un composant 100 % signals alimenté par HTTP via `toSignal`.
- [ ] Tu sais dire en une phrase quand une Promise est plus adaptée qu'un Observable.
