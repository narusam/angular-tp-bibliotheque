# 📚 Bibliothèque · Application Angular commentée

Application **complète** de gestion de bibliothèque (livres, auteurs, membres, emprunts)
écrite en **Angular 22** moderne avec **Angular Material**, pour apprendre en lisant du vrai
code. Tout le code pertinent est **commenté en français** : le *pourquoi*, pas seulement le *quoi*.
Elle est branchée sur une **fausse API REST** qui imite un backend Spring Boot.

Ce que tu y trouves :

- tables Material avec **filtres, tri et pagination** (côté serveur, `MatTableDataSource`, signals) ;
- **formulaires** de création / modification / suppression avec validations (sync, async,
  cross-field, `FormArray`), datepicker, autocomplete, stepper, dialogues ;
- **communication** parent → enfant, enfant → parent, `model()`, `viewChild`, frères via
  service, petit-enfant → grand-parent (page « Labo communication ») ;
- **routing** : lazy loading, routes enfants (maître / détail), guards, `canDeactivate`,
  **resolvers** (Observable et Promise), query params dans des `input()` ;
- **RxJS** : `switchMap`, `debounceTime`, `forkJoin`, `toSignal`, `takeUntilDestroyed`, pipe `async`,
  `firstValueFrom` / `async-await` ;
- pages **multi-panneaux**, tableau de bord avec **graphiques SVG**, `@defer` ;
- **charte graphique** Material 3 avec mode clair / sombre ;
- intercepteurs HTTP (chargement global, erreurs), rôles simulés, liste de lecture persistée ;
- tests unitaires **Vitest** (services, pipes, validateurs, guard, composant).

👉 La carte « notion → fichier » est dans [`docs/GUIDE.md`](docs/GUIDE.md).

## Prérequis

- Node.js 22 LTS (ou plus récent) et npm
- Claude Code (facultatif, recommandé) : https://code.claude.com/docs
- Un éditeur (VS Code + extension Angular Language Service recommandés)

## Démarrage

```bash
npm install
npm run dev
```

- Application : http://localhost:4200
- API : http://localhost:3000/api/books (ou via Angular : http://localhost:4200/api/books)

| Commande | Rôle |
|----------|------|
| `npm run dev` | lance l'API et Angular ensemble |
| `npm start` | Angular seul (`ng serve`, avec le proxy `/api`) |
| `npm run api` | API seule (json-server, port 3000, latence 500 ms) |
| `npm run api:reset` | remet les données de départ |
| `npm test` | tests unitaires (Vitest) |
| `npm run build` | build de production |

> Astuce : le menu du compte (icône en haut à droite) bascule entre **bibliothécaire** (tous
> les droits) et **lecteur** (lecture seule). Les boutons et les routes protégées s'adaptent.

## Les pages

| Page | URL | Notions principales |
|------|-----|---------------------|
| Tableau de bord | `/dashboard` | `forkJoin`, `computed`, graphiques SVG, `@defer` |
| Livres | `/books` | table paginée serveur, filtres enfant → parent, `linkedSignal`, suppression |
| Fiche livre | `/books/:id` | resolver, multi-panneaux, onglets, chargement secondaire |
| Formulaire livre | `/books/new`, `/books/:id/edit` | formulaire typé, validateurs, guards |
| Auteurs | `/authors`, `/authors/:id` | maître / détail, routes enfants, store, dialogue |
| Membres | `/members` | `MatTableDataSource`, tiroir latéral, `viewChild` |
| Formulaire membre | `/members/new`, `/members/:id/edit` | `FormArray`, datepicker, radio |
| Emprunts | `/loans`, `/loans/new` | pagination signals, chips, stepper, autocomplete |
| Ma liste de lecture | `/reading-list` | état partagé, `effect` + localStorage |
| Labo communication | `/lab` | toutes les communications entre composants |

## Structure

```
src/app/
  core/       modèles, services HTTP (api/), intercepteurs (http/), guards, services transverses
  shared/     composants de présentation, graphiques, pipes, validateurs de formulaires
  layout/     shell : barre d'outils, menu latéral, thème
  features/   un dossier par fonctionnalité (dashboard, books, authors, members, loans, ...)
mock-api/     fausse API REST (json-server)
docs/         GUIDE.md : où trouver chaque notion
tp/           8 exercices pour modifier et étendre l'application
.claude/      commandes /explique, /tp et /review pour Claude Code
```

## La fausse API

Fichiers dans [`mock-api/`](mock-api) : `db.seed.json` contient les données de départ, copiées
dans `db.json` au premier lancement (ce dernier n'est pas versionné, car l'API l'écrit
à chaque `POST`, `PUT`, `PATCH` ou `DELETE`).

| Ressource | Exemples |
|-----------|----------|
| `/api/books` | `GET /api/books?q=lune`, `GET /api/books?genre=ROMAN`, `GET /api/books/3?_expand=author` |
| `/api/authors` | `GET /api/authors/5?_embed=books` |
| `/api/members` | `GET /api/members` |
| `/api/loans` | `GET /api/loans?memberId=1&_expand=book` |

Pagination et tri : `?_page=1&_limit=5` (total dans l'en-tête `X-Total-Count`),
`?_sort=title&_order=asc`. Les routes `/api/...` reproduisent le préfixe d'un backend
Spring Boot ; le jour où tu brancheras le vrai backend, seuls `proxy.conf.json` et la
traduction des réponses dans `core/api/` devront changer.

## Apprendre avec Claude Code

Lance `claude` à la racine du projet (il lit [`CLAUDE.md`](CLAUDE.md) et joue le rôle de mentor) :

- **`/explique src/app/features/books/book-list/book-list.ts`** ou **`/explique resolvers`** :
  visite guidée d'un fichier ou d'une notion ;
- **`/tp 3`** : accompagnement pas à pas sur l'exercice 3 de [`tp/`](tp/README.md) ;
- **`/review`** : relecture de mentor de tes modifications.

Claude peut aussi modifier le code si tu le lui demandes (« ajoute une colonne ISBN »). Pour
t'entraîner, dis-lui plutôt « je veux le faire moi-même » : il te donnera des pistes et du
code à recopier.
