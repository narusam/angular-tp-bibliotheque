import { inject } from '@angular/core';
import { ResolveFn, Routes } from '@angular/router';
import { forkJoin } from 'rxjs';
import { BookService } from '../../core/api/book.service';
import { MemberService } from '../../core/api/member.service';
import { librarianGuard } from '../../core/guards/librarian.guard';
import { unsavedChangesGuard } from '../../core/guards/unsaved-changes.guard';
import { Book, Member } from '../../core/models';

export interface LoanFormData {
  books: Book[];
  members: Member[];
}

/**
 * `forkJoin` lance plusieurs requêtes EN PARALLÈLE et émet une seule fois, quand TOUTES
 * sont terminées, un objet avec les résultats. Équivalent RxJS de `Promise.all`.
 * Ici : livres et membres arrivent ensemble en ~500 ms au lieu de ~1 s l'un après l'autre.
 */
const loanFormDataResolver: ResolveFn<LoanFormData> = () =>
  forkJoin({
    books: inject(BookService).getAll(),
    members: inject(MemberService).getAll(),
  });

export const LOANS_ROUTES: Routes = [
  {
    path: '',
    title: 'Emprunts · Bibliothèque',
    loadComponent: () => import('./loan-list/loan-list').then((m) => m.LoanList),
  },
  {
    path: 'new',
    title: 'Nouvel emprunt · Bibliothèque',
    loadComponent: () => import('./loan-create/loan-create').then((m) => m.LoanCreate),
    canActivate: [librarianGuard],
    canDeactivate: [unsavedChangesGuard],
    resolve: { data: loanFormDataResolver },
  },
];
