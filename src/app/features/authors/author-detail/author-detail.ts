import { Component, computed, inject, input, linkedSignal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { Router, RouterLink } from '@angular/router';
import { filter, switchMap } from 'rxjs';
import { AuthorWithBooks } from '../../../core/api/author.service';
import { AuthService } from '../../../core/services/auth.service';
import { ConfirmService } from '../../../core/services/confirm.service';
import { NotificationService } from '../../../core/services/notification.service';
import { StatCard } from '../../../shared/components/stat-card/stat-card';
import { FullNamePipe } from '../../../shared/pipes/full-name.pipe';
import { GenreLabelPipe } from '../../../shared/pipes/genre-label.pipe';
import { openAuthorDialog } from '../author-form-dialog/author-form-dialog';
import { AuthorStore } from '../author.store';

/** Fiche d'un auteur (panneau de droite de la page maître / détail). */
@Component({
  selector: 'app-author-detail',
  imports: [
    RouterLink,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    StatCard,
    FullNamePipe,
    GenreLabelPipe,
  ],
  template: `
    @let a = current();
    <header class="head">
      <div>
        <h2>{{ a | fullName }}</h2>
        <p class="muted">{{ a.nationality }} · né(e) en {{ a.birthYear }}</p>
      </div>
      @if (auth.isLibrarian()) {
        <div class="actions">
          <button mat-stroked-button (click)="edit()"><mat-icon>edit</mat-icon> Modifier</button>
          <button mat-button class="danger" (click)="remove()">
            <mat-icon>delete</mat-icon> Supprimer
          </button>
        </div>
      }
    </header>

    <div class="grid grid--stats">
      <app-stat-card label="Livres" [value]="a.books.length" icon="menu_book" />
      <app-stat-card
        label="Exemplaires"
        [value]="totalCopies()"
        icon="inventory_2"
        tone="success"
      />
      <app-stat-card
        label="Pages écrites"
        [value]="totalPages()"
        icon="description"
        tone="warning"
      />
    </div>

    <h3>Bibliographie</h3>
    <div class="books">
      @for (book of a.books; track book.id) {
        <a class="book" [routerLink]="['/books', book.id]">
          <strong>{{ book.title }}</strong>
          <span class="muted">{{ book.publicationYear }}</span>
          <mat-chip-set
            ><mat-chip>{{ book.genre | genreLabel }}</mat-chip></mat-chip-set
          >
        </a>
      } @empty {
        <p class="muted">Aucun livre de cet auteur dans le catalogue.</p>
      }
    </div>
  `,
  styles: `
    .head {
      display: flex;
      justify-content: space-between;
      gap: 1rem;
      flex-wrap: wrap;
      margin-bottom: 1.25rem;
    }
    h2 {
      margin: 0;
      font-size: 1.8rem;
    }
    .actions {
      display: flex;
      gap: 0.5rem;
      align-items: start;
    }
    .books {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
      gap: 0.75rem;
    }
    .book {
      display: grid;
      gap: 0.25rem;
      padding: 1rem;
      border-radius: 12px;
      text-decoration: none;
      color: inherit;
      background: var(--mat-sys-surface-container-low);
      transition: transform 0.15s;
    }
    .book:hover {
      transform: translateY(-2px);
      background: var(--mat-sys-surface-container);
    }
  `,
})
export class AuthorDetail {
  private readonly store = inject(AuthorStore);
  private readonly dialog = inject(MatDialog);
  private readonly confirm = inject(ConfirmService);
  private readonly notifications = inject(NotificationService);
  private readonly router = inject(Router);
  protected readonly auth = inject(AuthService);

  /** Donnée du resolver. Un input est en LECTURE SEULE pour le composant. */
  readonly author = input.required<AuthorWithBooks>();

  /**
   * Copie locale MODIFIABLE de l'input, grâce à `linkedSignal` :
   * - quand on choisit un autre auteur, l'input change et `current` repart de sa valeur ;
   * - après une modification, on fait `current.set(...)` sans recharger la page.
   */
  protected readonly current = linkedSignal(() => this.author());

  protected readonly totalCopies = computed(() =>
    this.current().books.reduce((sum, b) => sum + b.totalCopies, 0),
  );
  protected readonly totalPages = computed(() =>
    this.current().books.reduce((sum, b) => sum + b.pages, 0),
  );

  protected edit(): void {
    const author = this.current();
    openAuthorDialog(this.dialog, { author })
      .afterClosed()
      .pipe(
        filter((draft) => draft !== undefined),
        // Le store met à jour la liste de gauche (composant frère) tout seul.
        switchMap((draft) => this.store.update(author.id, draft)),
      )
      .subscribe((updated) => {
        this.current.set({ ...updated, books: author.books });
        this.notifications.success('Auteur modifié.');
      });
  }

  protected async remove(): Promise<void> {
    const author = this.current();
    // Règle métier : on ne supprime pas un auteur qui a encore des livres.
    if (author.books.length > 0) {
      this.notifications.error('Supprime ou réattribue d’abord ses livres.');
      return;
    }
    const ok = await this.confirm.ask({
      title: 'Supprimer cet auteur ?',
      message: `${author.firstName} ${author.lastName} sera supprimé.`,
      confirmLabel: 'Supprimer',
      danger: true,
    });
    if (ok) {
      this.store.remove(author.id).subscribe(() => {
        this.notifications.success('Auteur supprimé.');
        void this.router.navigate(['/authors']);
      });
    }
  }
}
