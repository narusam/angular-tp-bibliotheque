# 📚 Bibliothèque · TP Angular

Projet fil rouge pour pratiquer Angular moderne (v21+, ici **Angular 22**) en 8 TP :
une petite application de gestion de bibliothèque (livres, auteurs, membres, emprunts),
branchée sur une **fausse API REST** qui imite un backend Spring Boot.

Tu codes toi-même. **Claude Code joue le rôle de mentor** : il présente les TP, propose du
code dans ses réponses, explique et relit ton travail, mais ne modifie pas tes fichiers à
ta place (règles dans [`CLAUDE.md`](CLAUDE.md)).

## Prérequis

- Node.js 22 LTS (ou plus récent) et npm
- Claude Code installé : https://code.claude.com/docs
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

## La fausse API

Fichiers dans [`mock-api/`](mock-api) : `db.seed.json` contient les données de départ, copiées
dans `db.json` au premier lancement (ce dernier n'est pas versionné, car l'API l'écrit
à chaque `POST`, `PUT`, `PATCH` ou `DELETE`).

| Ressource | Exemples |
|-----------|----------|
| `/api/books` | `GET /api/books?q=lune`, `GET /api/books?genre=ROMAN`, `GET /api/books/3?_expand=author` |
| `/api/authors` | `GET /api/authors/5?_embed=books` |
| `/api/members` | `GET /api/members` |
| `/api/loans` | `GET /api/loans?status=EN_RETARD&_expand=book&_expand=member` |

Pagination et tri : `?_page=1&_limit=5`, `?_sort=title&_order=asc`. Les routes `/api/...`
reproduisent le préfixe d'un backend Spring Boot ; le jour où tu brancheras le vrai backend,
seul `proxy.conf.json` (et le format de certaines réponses) devra changer.

## Travailler un TP avec Claude Code

1. Crée la branche du TP : `git switch -c tp-01`.
2. Lance `claude` à la racine du projet. Il lit automatiquement `CLAUDE.md`.
3. Tape **`/tp 1`** : Claude présente l'énoncé, les notions, puis t'accompagne étape par étape.
4. Code toi-même. Pose tes questions librement (« pourquoi mon computed ne bouge pas ? »,
   « propose-moi le code du service »). Claude répond avec des explications et du code à
   recopier, sans écrire dans tes fichiers.
5. Quand tu penses avoir fini, tape **`/review`** : relecture de mentor (ce qui va, ce qui
   est à corriger avec propositions de code, objectifs atteints, une question de compréhension).
6. Commit, merge dans `main` (ou garde la branche), puis passe au TP suivant.

### Bons réflexes

- **Mode plan** (`Shift+Tab` jusqu'à « plan mode ») : Claude ne peut alors rien modifier.
  Pratique quand tu veux être sûr de garder la main.
- Si Claude propose d'éditer un fichier, tu peux refuser la demande de permission : il te
  donnera le code dans sa réponse.
- Pour qu'il le fasse exceptionnellement à ta place, dis-le explicitement :
  « applique cette correction dans `book.service.ts` ».
- Écris tes conclusions dans un fichier `NOTES.md` : plusieurs TP te le demandent, et c'est
  ta fiche de révision.

## Les TP

Voir [`tp/README.md`](tp/README.md).

| TP | Thème |
|----|-------|
| 1 | Setup moderne, structure, signals |
| 2 | Composants : `input()`, `output()`, control flow, content projection |
| 3 | Communication entre composants : service signals vs `BehaviorSubject` |
| 4 | Routing : lazy loading, paramètres, guards |
| 5 | Resolvers |
| 6 | HTTP et RxJS : recherche réactive, `combineLatest`, intercepteurs |
| 7 | Souscriptions, `toSignal`, Promise vs Observable |
| 8 | Formulaires réactifs typés, puis préparation à Spring Boot |

## Structure

```
.claude/commands/   commandes /tp et /review pour Claude Code
mock-api/           fausse API REST (json-server)
src/app/            application Angular (squelette à construire au fil des TP)
tp/                 énoncés des TP
CLAUDE.md           règles de Claude Code en mode mentor
proxy.conf.json     redirection /api → http://localhost:3000
```
