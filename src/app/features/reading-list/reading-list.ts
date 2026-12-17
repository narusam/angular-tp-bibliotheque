import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { RouterLink } from '@angular/router';
import { ReadingListService } from '../../core/services/reading-list.service';
import { EmptyState } from '../../shared/components/empty-state/empty-state';
import { PageHeader } from '../../shared/components/page-header/page-header';

/**
 * « Ma liste de lecture » : lit le même ReadingListService que la table des livres et le
 * badge de la barre d'outils. Retire un livre ici : le badge se met à jour instantanément.
 */
@Component({
  selector: 'app-reading-list',
  imports: [RouterLink, MatListModule, MatIconModule, MatButtonModule, PageHeader, EmptyState],
  template: `
    <app-page-header title="Ma liste de lecture" icon="bookmarks">
      <span subtitle
        >{{ list.count() }} livre(s) · sauvegardée dans le navigateur (localStorage)</span
      >
      @if (list.count() > 0) {
        <button mat-button (click)="list.clear()"><mat-icon>clear_all</mat-icon> Vider</button>
      }
    </app-page-header>

    <section class="panel">
      @if (list.count() > 0) {
        <mat-list>
          @for (item of list.items(); track item.id; let i = $index) {
            <mat-list-item>
              <span matListItemAvatar class="rank">{{ i + 1 }}</span>
              <a matListItemTitle [routerLink]="['/books', item.id]">{{ item.title }}</a>
              <span matListItemLine>{{ item.author }}</span>
              <button
                matListItemMeta
                mat-icon-button
                (click)="list.remove(item.id)"
                aria-label="Retirer"
              >
                <mat-icon>bookmark_remove</mat-icon>
              </button>
            </mat-list-item>
          }
        </mat-list>
      } @else {
        <app-empty-state
          message="Ta liste est vide. Ajoute des livres depuis le catalogue."
          icon="bookmark_border"
        >
          <a mat-flat-button routerLink="/books">Parcourir les livres</a>
        </app-empty-state>
      }
    </section>
  `,
  styles: `
    .rank {
      display: grid;
      place-items: center;
      font-weight: 700;
      color: var(--mat-sys-on-tertiary-container);
      background: var(--mat-sys-tertiary-container);
    }
  `,
})
export class ReadingList {
  protected readonly list = inject(ReadingListService);
}
