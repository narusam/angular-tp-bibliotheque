# Tutoriel guidé : RxJS avec une vraie API Spring Boot

Tu vas construire toi-même une page **« Labo RxJS »** dans l'application, étape par étape.
Le code est prêt à copier/coller, mais il arrive en deux temps : d'abord une version **piège**
que tu exécutes pour voir le problème de tes yeux, puis la version **corrigée**.

## Qui fournit les données ?

| Données | D'où viennent-elles ? |
|---|---|
| Livres, auteurs, membres, emprunts de l'application | **mockées dans Angular** (`src/app/core/mock/`), aucun serveur nécessaire |
| Tout ce qui commence par `/api/lab` | **Spring Boot** (`backend/`), en mémoire, sans base de données |

Pourquoi un vrai serveur pour RxJS ? Parce que RxJS sert surtout à gérer le temps : réponses lentes
ou dans le désordre, pannes, annulations, messages en direct. Un mock ne montre pas bien tout ça.

## Préparer ta machine

1. Il te faut un **JDK 17 ou plus récent**. Vérifie avec `java -version`. S'il manque, installe
   Temurin 21 depuis https://adoptium.net. Maven n'est pas nécessaire : `mvnw` s'en charge.
2. Ouvre **deux terminaux** à la racine du projet.

**Terminal 1, Spring Boot** (le premier lancement télécharge les dépendances) :

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

Sous macOS ou Linux : `./mvnw spring-boot:run`.

**Terminal 2, Angular** :

```powershell
npm install
npm start
```

3. Ouvre http://localhost:4200/api/lab/books?q=lune. Tu dois voir un livre en JSON. Angular a
   transmis l'appel à Spring Boot (port 8080) grâce à `proxy.conf.json` : pas de souci de CORS.

## Les étapes

| # | Étape | Ce que tu apprends |
|---|---|---|
| [0](00-preparation.md) | Préparer le labo | modèles, service HTTP, page et routes |
| [1](01-bases.md) | Les bases | Observable froid ou chaud, `Subject`, `BehaviorSubject`, désabonnement |
| [2](02-recherche.md) | Une recherche fiable | `debounceTime`, `distinctUntilChanged`, `switchMap`, `catchError` bien placé |
| [3](03-les-quatre-map.md) | Les quatre `xxxMap` | `switchMap`, `concatMap`, `mergeMap`, `exhaustMap` |
| [4](04-combiner.md) | Combiner des appels | `switchMap` en chaîne, `forkJoin`, `combineLatest` |
| [5](05-erreurs.md) | Gérer les pannes | `retry`, `timeout`, `catchError`, `finalize` |
| [6](06-cache.md) | Mettre en cache | `shareReplay` et ses pièges |
| [7](07-temps-reel.md) | Suivre en direct | polling avec `timer` et `takeWhile`, SSE |
| [8](08-angular-moderne.md) | RxJS et signals | `toSignal`, `toObservable`, `rxResource`, `httpResource` |

Compte 30 à 45 minutes par étape. Travaille sur une branche : `git switch -c labo-rxjs`, avec un
commit par étape.

## Comment lire les blocs de code

- Un bloc qui commence par `// src/app/...` est un **fichier complet** : crée-le à ce chemin.
- Un bloc qui commence par `// ▼ REMPLACE dans ...` contient la nouvelle version de ce qui se trouve
  **entre les lignes `// ▼` et `// ▲`** du fichier. Garde ces deux lignes, elles resservent.
- Un bloc qui commence par `// + AJOUTE dans ...` se colle à l'endroit indiqué.

Certains `import` ne servent qu'à la version corrigée : c'est normal qu'ils soient grisés au début.

**Garde les outils du navigateur ouverts** (F12, onglet Réseau) et un œil sur le terminal de Spring
Boot. C'est là qu'on voit les requêtes annulées, doublées ou relancées.

Dans Claude Code, `/rxjs 2` t'accompagne sur l'étape 2, et `/review` relit ton code.

## Aide-mémoire

**Quel opérateur choisir ?**

| Besoin | Opérateur |
|---|---|
| Recherche, filtre, changement d'id : seule la dernière demande compte | `switchMap` |
| Enregistrer dans l'ordre, sans rien perdre | `concatMap` |
| Actions indépendantes, en parallèle | `mergeMap` |
| Éviter le double-clic | `exhaustMap` |
| Plusieurs appels en parallèle, un seul résultat à la fin | `forkJoin` |
| Recalculer dès qu'une source change | `combineLatest` |
| Partager le résultat d'un appel | `shareReplay` |

**Les réflexes à garder**

1. Pas de `subscribe` dans un `subscribe` : utilise un `xxxMap`.
2. `catchError` à l'**intérieur** du `switchMap`, sinon la première erreur arrête tout le flux.
3. Pas de `switchMap` pour un `POST` : annuler côté navigateur n'annule pas côté serveur.
4. `retry` seulement sur les lectures. Relancer un `POST` peut créer un doublon.
5. `takeUntilDestroyed()` sur tout flux qui ne se termine pas tout seul.
6. `forkJoin` attend que **toutes** les sources se terminent.
7. **Signals pour l'état affiché, RxJS pour ce qui dépend du temps.**

## Si ça ne marche pas

| Symptôme | Cause probable |
|---|---|
| « Impossible de joindre l'API » ou erreur 502 | Spring Boot n'est pas lancé |
| `Port 8080 was already in use` | un autre programme utilise ce port : arrête-le, ou change `server.port` dans `application.properties` **et** la cible dans `proxy.conf.json` |
| `release version 17 not supported` | ton JDK est trop ancien |
| `JAVA_HOME` introuvable | installe Temurin en cochant « Set JAVA_HOME », puis rouvre le terminal |
