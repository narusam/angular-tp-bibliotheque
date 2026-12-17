# TP 3 · Communication entre composants

**Durée indicative** : 2 h · **Prérequis** : TP 2 · **Branche** : `tp-03`

## 🎯 Objectifs

- Connaître les 4 grandes façons de faire communiquer des composants.
- Partager un état entre composants **non liés** grâce à un service.
- Implémenter ce service une fois avec des **signals**, une fois avec un **BehaviorSubject**,
  et comparer.

## 📚 Notions

Parent → enfant (`input`), enfant → parent (`output`), two-way (`model`), service
`providedIn: 'root'`, `inject()`, état privé en écriture / public en lecture
(`asReadonly()`, `asObservable()`), `BehaviorSubject`, `async` pipe.

## 🚦 Point de départ

Ta liste de livres du TP 2 avec les favoris gérés dans `BookListPage`.

## 🪜 Étapes

1. **Le problème** : ajoute dans l'en-tête de `App` un badge « ⭐ N » qui doit afficher le
   nombre de favoris. Constate que l'en-tête et `BookListPage` ne sont pas parent/enfant.
2. **Service signals** : crée `core/services/favorites.store.ts`.
   - un signal **privé** `_ids` (un `Set<number>` ou un tableau) ;
   - une exposition **publique en lecture seule** (`ids`, `count`) ;
   - des méthodes `toggle(book)`, `isFavorite(id)`, `clear()`.
   Branche l'en-tête et la liste dessus. Le state ne vit plus dans la page.
3. **Persistance** : avec un `effect`, sauvegarde les favoris dans `localStorage` et
   recharge-les au démarrage du service.
4. **Version RxJS** : crée `favorites-rx.store.ts` avec un `BehaviorSubject<number[]>`
   privé et un `favorites$` public (`asObservable()`). Dans un composant de test (ou une
   branche), affiche le compteur avec le pipe `async`.
5. **Comparaison** : écris dans `NOTES.md` un tableau signals vs BehaviorSubject :
   lecture de la valeur courante, dérivation (`computed` vs `map`), nettoyage, cas où
   chacun est préférable.
6. **Filtre** : un composant `BookFilter` (enfant de la page) avec un champ texte en
   `model<string>()`. La page filtre la liste avec un `computed`.

## 💡 Indices

<details><summary>Pourquoi exposer en lecture seule ?</summary>

Si n'importe quel composant peut faire `store.ids.set(...)`, impossible de savoir qui modifie
l'état. Seules les méthodes du service doivent pouvoir écrire.
</details>

<details><summary>Mon signal ne déclenche pas de mise à jour avec un Set</summary>

`update(s => { s.add(id); return s; })` renvoie **la même référence** : Angular considère
que rien n'a changé. Que faut-il renvoyer à la place ?
</details>

## ✅ Critères de réussite

- [ ] Le badge de l'en-tête et la liste restent synchronisés.
- [ ] Aucun composant ne peut modifier directement l'état du store.
- [ ] Les favoris survivent à un rechargement de la page.
- [ ] Tu sais dire quand choisir un `input` plutôt qu'un service.
