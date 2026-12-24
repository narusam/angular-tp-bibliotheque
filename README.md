# 📚 Bibliothèque · Application Angular commentée

Application **complète** de gestion de bibliothèque (livres, auteurs, membres, emprunts)
écrite en **Angular 22** moderne avec **Angular Material**, pour apprendre en lisant du vrai
code. Tout le code pertinent est **commenté en français** : le *pourquoi*, pas seulement le *quoi*.
Ses données sont **mockées dans Angular** : aucun serveur à lancer. Une petite **API Spring Boot**
sert au [tutoriel RxJS](tutoriel-rxjs/README.md).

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
- Un JDK 17 ou plus récent, seulement pour le tutoriel RxJS (Maven n'est pas nécessaire)
- Claude Code (facultatif, recommandé) : https://code.claude.com/docs
- Un éditeur (VS Code + extension Angular Language Service recommandés)

## Démarrage

```bash
npm install
npm start
```

- Application : http://localhost:4200

Pour le tutoriel RxJS, lance aussi Spring Boot dans un second terminal (port 8080) :

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

Sous macOS ou Linux : `./mvnw spring-boot:run`.

| Commande | Rôle |
|----------|------|
| `npm start` | lance l'application (`ng serve`, avec le proxy `/api` vers Spring Boot) |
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
  core/       modèles, services HTTP (api/), données mockées (mock/), intercepteurs (http/),
              guards, services transverses
  shared/     composants de présentation, graphiques, pipes, validateurs de formulaires
  layout/     shell : barre d'outils, menu latéral, thème
  features/   un dossier par fonctionnalité (dashboard, books, authors, members, loans, ...)
backend/      API Spring Boot en mémoire, pour le tutoriel RxJS
tutoriel-rxjs/  tutoriel guidé : RxJS avec Spring Boot, code à copier/coller
docs/         GUIDE.md : où trouver chaque notion
tp/           8 exercices pour modifier et étendre l'application
.claude/      commandes /explique, /tp, /rxjs et /review pour Claude Code
```

## D'où viennent les données ?

**L'application** (livres, auteurs, membres, emprunts) utilise des données mockées. Les services
appellent `/api/books` avec `HttpClient` comme d'habitude, et
[`mock-api.interceptor.ts`](src/app/core/mock/mock-api.interceptor.ts) répond à la place du serveur.

- Les données de départ sont dans [`mock-data.ts`](src/app/core/mock/mock-data.ts).
- Créer, modifier et supprimer fonctionne, mais **recharger la page (F5) remet tout à zéro**.
- Ces appels n'apparaissent pas dans l'onglet Réseau : rien ne part vraiment.
- Paramètres compris : `q`, `champ=valeur`, `champ_gte`, `_sort`, `_order`, `_page`, `_limit`
  (total dans l'en-tête `X-Total-Count`), `_expand`, `_embed`.

**Le tutoriel RxJS** utilise l'API Spring Boot de [`backend/`](backend), sous `/api/lab` :

| Point d'entrée | Particularité |
|---|---|
| `GET /api/lab/books?q=` | plus le texte est court, plus c'est lent |
| `GET /api/lab/books/{id}`, `/authors`, `/authors/{id}` | données simples, 404 si l'id est inconnu |
| `GET /api/lab/stats` | compte les appels reçus |
| `GET`, `POST`, `DELETE /api/lab/loans` | la création dure 1,5 s |
| `GET /api/lab/unstable` | échoue deux fois sur trois (503) |
| `GET /api/lab/slow` | répond après 5 s |
| `POST /api/lab/exports`, `GET /api/lab/exports/{id}` | tâche longue de 8 s |
| `GET /api/lab/notifications/stream` | temps réel (SSE), un message toutes les 2 s |

## Apprendre avec Claude Code

Lance `claude` à la racine du projet (il lit [`CLAUDE.md`](CLAUDE.md) et joue le rôle de mentor) :

- **`/explique src/app/features/books/book-list/book-list.ts`** ou **`/explique resolvers`** :
  visite guidée d'un fichier ou d'une notion ;
- **`/tp 3`** : accompagnement pas à pas sur l'exercice 3 de [`tp/`](tp/README.md) ;
- **`/rxjs 2`** : accompagnement sur l'étape 2 du [tutoriel RxJS](tutoriel-rxjs/README.md) ;
- **`/review`** : relecture de mentor de tes modifications.

Claude peut aussi modifier le code si tu le lui demandes (« ajoute une colonne ISBN »). Pour
t'entraîner, dis-lui plutôt « je veux le faire moi-même » : il te donnera des pistes et du
code à recopier.
