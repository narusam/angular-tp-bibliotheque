import { Routes } from '@angular/router';
import { librarianGuard } from '../../core/guards/librarian.guard';
import { unsavedChangesGuard } from '../../core/guards/unsaved-changes.guard';
import { authorsResolver, bookForEditResolver, bookResolver } from './book.resolvers';

/**
 * Routes de la fonctionnalité « Livres », chargées en lazy loading depuis `app.routes.ts`
 * (`loadChildren`). Les chemins sont relatifs à `/books`.
 *
 * L'ORDRE compte : `new` doit être déclaré avant `:id`, sinon « new » serait pris pour un id.
 */
export const BOOKS_ROUTES: Routes = [
  {
    path: '',
    title: 'Livres · Bibliothèque',
    loadComponent: () => import('./book-list/book-list').then((m) => m.BookList),
  },
  {
    path: 'new',
    title: 'Nouveau livre · Bibliothèque',
    loadComponent: () => import('./book-form/book-form').then((m) => m.BookForm),
    canActivate: [librarianGuard], // peut-on ENTRER ?
    canDeactivate: [unsavedChangesGuard], // peut-on SORTIR ?
    resolve: { authors: authorsResolver },
  },
  {
    path: ':id',
    title: 'Fiche livre · Bibliothèque',
    loadComponent: () => import('./book-detail/book-detail').then((m) => m.BookDetail),
    resolve: { book: bookResolver },
  },
  {
    path: ':id/edit',
    title: 'Modifier un livre · Bibliothèque',
    loadComponent: () => import('./book-form/book-form').then((m) => m.BookForm),
    canActivate: [librarianGuard],
    canDeactivate: [unsavedChangesGuard],
    resolve: { book: bookForEditResolver, authors: authorsResolver },
  },
];
