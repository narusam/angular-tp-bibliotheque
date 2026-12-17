import { Routes } from '@angular/router';

/**
 * Routes principales.
 *
 * Toutes les pages sont chargées en **lazy loading** :
 * - `loadComponent` pour une page seule ;
 * - `loadChildren` pour une fonctionnalité qui a ses propres sous-routes.
 * Le code d'une page n'est téléchargé qu'à la première visite : le bundle initial reste
 * léger. Lance `npm run build` et regarde la section « Lazy chunk files » pour le voir.
 *
 * `title` met à jour l'onglet du navigateur à chaque navigation.
 */
export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  {
    path: 'dashboard',
    title: 'Tableau de bord · Bibliothèque',
    loadComponent: () => import('./features/dashboard/dashboard').then((m) => m.Dashboard),
  },
  {
    path: 'books',
    loadChildren: () => import('./features/books/books.routes').then((m) => m.BOOKS_ROUTES),
  },
  {
    path: 'authors',
    loadChildren: () => import('./features/authors/authors.routes').then((m) => m.AUTHORS_ROUTES),
  },
  {
    path: 'members',
    loadChildren: () => import('./features/members/members.routes').then((m) => m.MEMBERS_ROUTES),
  },
  {
    path: 'loans',
    loadChildren: () => import('./features/loans/loans.routes').then((m) => m.LOANS_ROUTES),
  },
  {
    path: 'reading-list',
    title: 'Ma liste de lecture · Bibliothèque',
    loadComponent: () => import('./features/reading-list/reading-list').then((m) => m.ReadingList),
  },
  {
    path: 'lab',
    title: 'Labo communication · Bibliothèque',
    loadComponent: () => import('./features/lab/communication-lab').then((m) => m.CommunicationLab),
  },
  {
    // Route « joker » : TOUJOURS en dernier, car le routeur prend la première qui correspond.
    path: '**',
    title: 'Page introuvable · Bibliothèque',
    loadComponent: () => import('./features/not-found/not-found').then((m) => m.NotFound),
  },
];
