import { Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { RouterLink } from '@angular/router';
import { EmptyState } from '../../shared/components/empty-state/empty-state';

/** Affiché par la route joker `**` pour toute URL inconnue. */
@Component({
  selector: 'app-not-found',
  imports: [RouterLink, MatButtonModule, EmptyState],
  template: `
    <app-empty-state message="Cette page n'existe pas (404)." icon="explore_off">
      <a mat-flat-button routerLink="/dashboard">Retour au tableau de bord</a>
    </app-empty-state>
  `,
})
export class NotFound {}
