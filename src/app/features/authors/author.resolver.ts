import { inject } from '@angular/core';
import { RedirectCommand, ResolveFn, Router } from '@angular/router';
import { catchError, of } from 'rxjs';
import { AuthorService, AuthorWithBooks } from '../../core/api/author.service';

/** Charge l'auteur ET ses livres (`_embed=books`) avant d'afficher la fiche. */
export const authorResolver: ResolveFn<AuthorWithBooks> = (route) => {
  const router = inject(Router);
  return inject(AuthorService)
    .getWithBooks(Number(route.paramMap.get('id')))
    .pipe(catchError(() => of(new RedirectCommand(router.parseUrl('/authors')))));
};
