import { Component } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { Routes } from '@angular/router';
import { authorResolver } from './author.resolver';
import { AuthorStore } from './author.store';

/** Affiché dans le panneau de droite tant qu'aucun auteur n'est sélectionné. */
@Component({
  selector: 'app-author-placeholder',
  imports: [MatIconModule],
  template: `
    <div class="placeholder muted">
      <mat-icon>arrow_back</mat-icon>
      <p>Sélectionne un auteur dans la liste.</p>
    </div>
  `,
  styles: `
    .placeholder {
      display: grid;
      place-items: center;
      min-height: 320px;
      text-align: center;
    }
  `,
})
export class AuthorPlaceholder {}

/**
 * Mise en page **maître / détail** avec des routes ENFANTS :
 *
 *   /authors      → AuthorsPage (liste à gauche) + AuthorPlaceholder (à droite)
 *   /authors/3    → AuthorsPage (liste à gauche) + AuthorDetail (à droite)
 *
 * AuthorsPage contient un `<router-outlet>` : c'est là que s'affiche la route enfant.
 * Le panneau de gauche ne se recharge pas quand on passe d'un auteur à l'autre.
 */
export const AUTHORS_ROUTES: Routes = [
  {
    path: '',
    title: 'Auteurs · Bibliothèque',
    // Le store est partagé par AuthorsPage ET ses enfants (injection hiérarchique).
    providers: [AuthorStore],
    loadComponent: () => import('./authors-page/authors-page').then((m) => m.AuthorsPage),
    children: [
      { path: '', component: AuthorPlaceholder },
      {
        path: ':id',
        loadComponent: () => import('./author-detail/author-detail').then((m) => m.AuthorDetail),
        resolve: { author: authorResolver },
      },
    ],
  },
];
