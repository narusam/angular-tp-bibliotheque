import { inject } from '@angular/core';
import { RedirectCommand, ResolveFn, Router } from '@angular/router';
import { catchError, firstValueFrom, of } from 'rxjs';
import { AuthorService } from '../../core/api/author.service';
import { BookService } from '../../core/api/book.service';
import { Author, Book } from '../../core/models';

/**
 * RESOLVERS : ils chargent les données AVANT d'afficher la page.
 *
 * Avantages : la page s'affiche directement avec ses données (pas d'écran à moitié vide),
 * et on peut rediriger si la ressource n'existe pas. Inconvénient : la navigation attend
 * la réponse (500 ms de latence simulée ici : observe la barre de progression en haut).
 *
 * Le composant reçoit la donnée dans un `input()` du même nom que la clé de `resolve`
 * (grâce à `withComponentInputBinding()`).
 */

/**
 * Version **Observable**.
 * En cas d'erreur (404...), on renvoie une `RedirectCommand` : le routeur annule la
 * navigation en cours et part vers /books à la place.
 */
export const bookResolver: ResolveFn<Book> = (route) => {
  const router = inject(Router);
  const id = Number(route.paramMap.get('id'));

  return inject(BookService)
    .getById(id)
    .pipe(catchError(() => of(new RedirectCommand(router.parseUrl('/books')))));
};

/**
 * Même besoin, version **Promise** avec `async/await`, pour comparer.
 *
 * ⚠️ Piège classique : `inject()` ne fonctionne que dans le « contexte d'injection », c'est-à-
 * dire AVANT le premier `await`. Après un `await`, ce contexte est perdu et `inject()`
 * lève une erreur. On récupère donc tous les services en tout premier.
 */
export const bookForEditResolver: ResolveFn<Book> = async (route) => {
  const books = inject(BookService);
  const router = inject(Router);
  const id = Number(route.paramMap.get('id'));

  try {
    // firstValueFrom : Observable → Promise (résolue avec la première valeur émise).
    return await firstValueFrom(books.getById(id));
  } catch {
    return new RedirectCommand(router.parseUrl('/books'));
  }
};

/** Liste des auteurs pour la liste déroulante du formulaire. */
export const authorsResolver: ResolveFn<Author[]> = () => inject(AuthorService).getAll();
