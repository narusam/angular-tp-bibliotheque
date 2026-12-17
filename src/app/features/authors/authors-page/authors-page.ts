import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatListModule } from '@angular/material/list';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter, switchMap } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationService } from '../../../core/services/notification.service';
import { PageHeader } from '../../../shared/components/page-header/page-header';
import { FullNamePipe } from '../../../shared/pipes/full-name.pipe';
import { openAuthorDialog } from '../author-form-dialog/author-form-dialog';
import { AuthorStore } from '../author.store';

/**
 * Page maître / détail des auteurs : liste à gauche, `<router-outlet>` à droite.
 */
@Component({
  selector: 'app-authors-page',
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    MatListModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatButtonModule,
    MatProgressBarModule,
    PageHeader,
    FullNamePipe,
  ],
  template: `
    <app-page-header title="Auteurs" icon="history_edu">
      <span subtitle>{{ store.authors().length }} auteur(s)</span>
      @if (auth.isLibrarian()) {
        <button mat-flat-button (click)="create()">
          <mat-icon>person_add</mat-icon>
          Nouvel auteur
        </button>
      }
    </app-page-header>

    <div class="master-detail">
      <!-- PANNEAU MAÎTRE -->
      <aside class="panel master">
        <mat-form-field subscriptSizing="dynamic">
          <mat-label>Filtrer</mat-label>
          <mat-icon matPrefix>search</mat-icon>
          <!-- Liaison manuelle d'un input vers un signal, sans formulaire. -->
          <input matInput [value]="store.search()" (input)="onSearch($event)" />
        </mat-form-field>

        @if (store.loading()) {
          <mat-progress-bar mode="indeterminate" />
        }

        <mat-nav-list>
          @for (author of store.filtered(); track author.id) {
            <!-- Lien RELATIF : [author.id] ajoute l'id à l'URL courante (/authors → /authors/3). -->
            <a
              mat-list-item
              [routerLink]="[author.id]"
              routerLinkActive
              #rla="routerLinkActive"
              [activated]="rla.isActive"
            >
              <span matListItemAvatar class="avatar"
                >{{ author.firstName[0] }}{{ author.lastName[0] }}</span
              >
              <span matListItemTitle>{{ author | fullName }}</span>
              <span matListItemLine>{{ author.nationality }} · né en {{ author.birthYear }}</span>
            </a>
          } @empty {
            <p class="muted">Aucun auteur trouvé.</p>
          }
        </mat-nav-list>
      </aside>

      <!-- PANNEAU DÉTAIL : la route enfant s'affiche ici. -->
      <section class="panel detail">
        <router-outlet />
      </section>
    </div>
  `,
  styles: `
    .master-detail {
      display: grid;
      grid-template-columns: minmax(260px, 340px) minmax(0, 1fr);
      gap: 1.25rem;
      align-items: start;
    }
    @media (max-width: 800px) {
      .master-detail {
        grid-template-columns: 1fr;
      }
    }
    .master {
      position: sticky;
      top: 88px;
      max-height: calc(100vh - 120px);
      overflow: auto;
    }
    mat-form-field {
      width: 100%;
    }
    .avatar {
      display: grid;
      place-items: center;
      font-weight: 600;
      color: var(--mat-sys-on-tertiary-container);
      background: var(--mat-sys-tertiary-container);
    }
  `,
})
export class AuthorsPage {
  protected readonly store = inject(AuthorStore);
  protected readonly auth = inject(AuthService);
  private readonly dialog = inject(MatDialog);
  private readonly router = inject(Router);
  private readonly notifications = inject(NotificationService);

  constructor() {
    this.store.load();
  }

  protected onSearch(event: Event): void {
    this.store.search.set((event.target as HTMLInputElement).value);
  }

  /**
   * Chaîne RxJS lisible : ouvrir le dialogue → si l'utilisateur a validé → créer → naviguer.
   * `filter` stoppe la chaîne si le dialogue est fermé sans valider (résultat undefined).
   */
  protected create(): void {
    openAuthorDialog(this.dialog, {})
      .afterClosed()
      .pipe(
        filter((draft) => draft !== undefined),
        switchMap((draft) => this.store.create(draft)),
      )
      .subscribe((author) => {
        this.notifications.success(`${author.firstName} ${author.lastName} a été ajouté.`);
        void this.router.navigate(['/authors', author.id]);
      });
  }
}
