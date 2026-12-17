# Exercices

L'application est complète et commentée. Ces 8 exercices te font **lire**, puis **modifier**
et **étendre** le code existant, dans l'ordre des notions. Chaque exercice indique les
fichiers à lire d'abord, ce qu'il faut ajouter, et les critères de réussite.

| # | Thème | Ce que tu ajoutes |
|---|-------|-------------------|
| [1](TP01-lecture-signals.md) | Lecture du code, signals | un indicateur du tableau de bord, un `computed` |
| [2](TP02-composants.md) | Composants | une vue « cartes » pour les livres (`input`, `output`, `ng-content`) |
| [3](TP03-communication.md) | Communication | une note en étoiles avec `model()` et un service partagé |
| [4](TP04-routing.md) | Routing | une page détail membre lazy, filtres des livres dans l'URL |
| [5](TP05-resolvers.md) | Resolvers | resolver `forkJoin`, titre d'onglet résolu |
| [6](TP06-http-rxjs.md) | HTTP et RxJS | intercepteur avec `retry`, recherche serveur des auteurs |
| [7](TP07-souscriptions-promise.md) | Souscriptions, Promise | export CSV en `async/await`, chasse aux fuites |
| [8](TP08-formulaires.md) | Formulaires | prolongation d'emprunt en dialogue, e-mail unique |

**Méthode** : une branche par exercice (`git switch -c ex-01`), puis `/tp 1` dans Claude
Code pour être accompagné, et `/review` quand tu as fini. Pour comprendre un fichier avant
de le modifier : `/explique <fichier>`. La carte des notions est dans
[`docs/GUIDE.md`](../docs/GUIDE.md).

Aucune solution n'est fournie : Claude Code te guide sans écrire à ta place (sauf si tu le
lui demandes).
