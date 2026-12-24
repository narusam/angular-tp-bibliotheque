# Guide des notions : où trouver quoi dans le code

Chaque notion importante pour un profil junior / intermédiaire, et le fichier qui l'illustre.
Les commentaires du code expliquent le **pourquoi** ; ce guide sert de carte.

> Astuce : dans Claude Code, tape `/explique <fichier ou notion>` pour une visite guidée.

## Parcours de lecture conseillé

1. `src/main.ts` → `src/app/app.config.ts` → `src/app/app.routes.ts` (démarrage, providers, routes)
2. `src/app/layout/shell/` (mise en page, navigation, thème, rôle)
3. `src/app/core/models/` puis `src/app/core/api/book.service.ts` (modèles et HTTP)
4. `src/app/features/books/` (liste → fiche → formulaire : le cœur de l'application)
5. `src/app/features/lab/communication-lab.ts` (toutes les communications entre composants)
6. Le reste des fonctionnalités : `authors/`, `members/`, `loans/`, `dashboard/`

## Composants et templates

| Notion | Où |
|---|---|
| Composant standalone, `imports` | tous les composants, ex. `shared/components/stat-card/stat-card.ts` |
| `input()`, `input.required()` | `shared/components/page-header/page-header.ts`, `stat-card.ts` |
| `output()` | `features/books/book-filters/book-filters.ts`, `shared/components/bar-chart/bar-chart.ts` |
| `model()` (liaison bidirectionnelle) | `features/lab/volume-slider.ts` |
| `viewChild()` | `layout/shell/shell.ts`, `features/members/member-list/member-list.ts`, `features/lab/communication-lab.ts` |
| Projection `ng-content` (avec `select`) | `shared/components/page-header/page-header.ts`, `features/lab/lab-card.ts` |
| `@if`, `@for` + `track`, `@empty`, `@let` | `features/books/book-detail/book-detail.html` |
| `@defer (on viewport)` + `@placeholder` | `features/dashboard/dashboard.html` |
| Pipes personnalisés (purs, avec paramètre) | `shared/pipes/genre-label.pipe.ts`, `shared/pipes/full-name.pipe.ts` |
| Pipes Angular (`date`, `async`) + locale fr | `app.config.ts`, `features/lab/siblings.ts` |
| Composant de présentation vs composant « conteneur » | `stat-card.ts` (présentation) vs `dashboard.ts` (conteneur) |
| Graphiques SVG pilotés par `computed` | `shared/components/bar-chart/`, `shared/components/donut-chart/` |

## Signals et état

| Notion | Où |
|---|---|
| `signal`, `computed`, `update` immuable | `core/services/reading-list.service.ts` |
| `asReadonly()` (encapsulation) | `core/services/auth.service.ts` |
| `linkedSignal` (valeur dérivée mais modifiable) | `features/books/book-list/book-list.ts`, `features/authors/author-detail/author-detail.ts` |
| `effect` (synchro avec le DOM / localStorage) | `core/services/theme.service.ts`, `reading-list.service.ts` |
| Store de fonctionnalité + injection hiérarchique | `features/authors/author.store.ts` + `authors.routes.ts` (`providers`) |
| Zoneless : pourquoi tout passe par des signals | `app.config.ts`, `features/lab/stopwatch.ts`, `features/books/book-form/book-form.ts` |

## Communication entre composants

| Cas | Technique | Où |
|---|---|---|
| Parent → enfant | `input()` | `BookList` → `BookFilters`, `MemberList` → `MemberSummary` |
| Enfant → parent | `output()` | `BookFilters.valueChange`, `DonutChart.sliceClick` → `Dashboard` |
| Bidirectionnel | `model()` | `features/lab/volume-slider.ts` |
| Parent → méthodes de l'enfant | `viewChild()` | `features/lab/communication-lab.ts` (chronomètre) |
| Frères / cousins | service + signals | `ReadingListService` (table des livres ↔ badge du menu), `AuthorStore` |
| Petit-enfant → grand-parent | service fourni par l'ancêtre | `features/lab/nested.ts` + `providers: [LabBus]` |
| Dialogue ↔ appelant | `MAT_DIALOG_DATA` / `dialogRef.close()` | `features/authors/author-form-dialog/`, `shared/components/confirm-dialog/` |
| Via l'URL | query params → `input()` | `Dashboard.openGenre()` → `BookList.genre` |

## Routing

| Notion | Où |
|---|---|
| Lazy loading `loadComponent` / `loadChildren` | `app.routes.ts`, `features/*/**.routes.ts` |
| Routes enfants + `<router-outlet>` imbriqué (maître / détail) | `features/authors/authors.routes.ts`, `authors-page.ts` |
| Paramètres et query params dans des `input()` | `withComponentInputBinding()` dans `app.config.ts`, `book-list.ts` (`genre`), `loan-create.ts` (`bookId`) |
| `routerLink`, `routerLinkActive`, liens relatifs | `layout/shell/shell.html`, `authors-page.ts` |
| `CanActivateFn` (renvoie `UrlTree`) | `core/guards/librarian.guard.ts` |
| `canActivateChild` sur un groupe de routes | `features/members/members.routes.ts` |
| `CanDeactivateFn` (renvoie une Promise) | `core/guards/unsaved-changes.guard.ts` |
| Route joker `**`, `title`, `redirectTo` | `app.routes.ts` |
| Transitions de page | `withViewTransitions()` dans `app.config.ts` |

## Resolvers et Promise

| Notion | Où |
|---|---|
| `ResolveFn` Observable + `RedirectCommand` | `features/books/book.resolvers.ts` (`bookResolver`) |
| `ResolveFn` async/await (Promise) + piège `inject()` après `await` | `book.resolvers.ts` (`bookForEditResolver`) |
| Resolver avec `forkJoin` (requêtes parallèles) | `features/loans/loans.routes.ts` |
| Resolver vs chargement dans le composant | `features/books/book-detail/book-detail.ts` (resolver pour le livre, chargement local pour l'historique) |
| `firstValueFrom` + `async/await` | `core/services/confirm.service.ts`, `book-list.ts` (`remove`) |

## HTTP et RxJS

| Notion | Où |
|---|---|
| Services HTTP, `HttpParams`, `observe: 'response'` (en-têtes) | `core/api/book.service.ts` |
| `InjectionToken` avec valeur par défaut | `core/api/api-url.token.ts` |
| Intercepteurs fonctionnels | `core/http/loading.interceptor.ts`, `core/http/error.interceptor.ts` |
| Données mockées : intercepteur qui répond à la place du serveur | `core/mock/mock-api.interceptor.ts` |
| `switchMap` (annulation), `catchError`, `finalize` | `features/books/book-list/book-list.ts` |
| `debounceTime`, `distinctUntilChanged`, `takeUntilDestroyed(destroyRef)` | `features/books/book-filters/book-filters.ts` |
| Enchaîner des appels (`switchMap` puis `map`) | `core/api/loan.service.ts` |
| `filter` + `switchMap` après un dialogue | `features/authors/authors-page/authors-page.ts` |
| `toSignal`, `toObservable` | `book-list.ts`, `book-detail.ts`, `layout/shell/shell.ts` |
| `Subject` + `scan` + pipe `async` | `features/lab/lab-bus.service.ts`, `features/lab/siblings.ts` |
| `takeUntilDestroyed()` dans le constructeur | `features/members/member-list/member-list.ts` |

Pour pratiquer ces notions face à un vrai serveur (lenteur, pannes, temps réel), suis le
[tutoriel RxJS](../tutoriel-rxjs/README.md).

## Formulaires

| Notion | Où |
|---|---|
| Formulaire réactif typé, `NonNullableFormBuilder` | `features/books/book-form/book-form.ts` |
| Validateurs personnalisés (fabriques) | `shared/forms/library-validators.ts` |
| Validateur de groupe (cross-field) | `availableNotAboveTotal`, `dateOrder` |
| Validateur asynchrone (ISBN déjà utilisé) | `uniqueValue` + `book-form.ts` |
| Messages d'erreur centralisés | `shared/forms/form-errors.ts` |
| `FormArray` (lignes dynamiques) | `features/members/member-form/` |
| Datepicker, radio, slide toggle, autocomplete | `member-form.html`, `loan-create.html`, `author-form-dialog.ts` |
| Assistant en étapes (`mat-stepper`) | `features/loans/loan-create/` |
| Création et modification avec le même composant | `book-form.ts`, `member-form.ts` |

## Tables Material : trois façons de paginer

| Approche | Où | Quand |
|---|---|---|
| **Côté serveur** (`_page`, `_limit`, `X-Total-Count`) + tri serveur | `features/books/book-list/` | gros volumes |
| **`MatTableDataSource`** (tri et pagination en mémoire) | `features/members/member-list/` | quelques centaines de lignes |
| **Signals purs** (`computed` + `slice`) | `features/loans/loan-list/` | quand on veut tout maîtriser |

## Charte graphique

- Thème Material 3 et variables de la charte : `src/styles.scss`
- Polices (Inter, DM Serif Display) et icônes Material Symbols : `src/index.html`
- Mode clair / sombre : `core/services/theme.service.ts` (propriété CSS `color-scheme`)

## Tests (Vitest)

| Ce qu'on teste | Où |
|---|---|
| Fonctions pures (validateurs, modèle) | `shared/forms/library-validators.spec.ts`, `core/models/loan.model.spec.ts` |
| Pipes | `shared/pipes/genre-label.pipe.spec.ts` |
| Service HTTP (`HttpTestingController`) | `core/api/book.service.spec.ts` |
| Service à signals + `effect` | `core/services/reading-list.service.spec.ts` |
| Guard fonctionnel | `core/guards/librarian.guard.spec.ts` |
| Composant : `setInput` et `output` | `features/lab/counter-display.spec.ts` |
