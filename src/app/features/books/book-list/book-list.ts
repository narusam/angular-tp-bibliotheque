import { Component, computed, inject, input, linkedSignal, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Router, RouterLink } from '@angular/router';
import { catchError, finalize, of, switchMap, tap } from 'rxjs';
import { BookService } from '../../../core/api/book.service';
import { Book, BookCriteria, emptyPage, Genre, GENRES } from '../../../core/models';
import { AuthService } from '../../../core/services/auth.service';
import { ConfirmService } from '../../../core/services/confirm.service';
import { NotificationService } from '../../../core/services/notification.service';
import { ReadingListService } from '../../../core/services/reading-list.service';
import { EmptyState } from '../../../shared/components/empty-state/empty-state';
import { PageHeader } from '../../../shared/components/page-header/page-header';
import { FullNamePipe } from '../../../shared/pipes/full-name.pipe';
import { GenreLabelPipe } from '../../../shared/pipes/genre-label.pipe';
import { BookFilters, BookFilterValue } from '../book-filters/book-filters';

/**
 * Liste des livres : table Material avec filtres, tri et pagination **côté serveur**.
 *
 * Flux de données (unidirectionnel) :
 *
 *   filtres / tri / page (signals)
 *        │ computed
 *        ▼
 *   criteria (signal) ──toObservable──► switchMap(appel HTTP) ──toSignal──► page (signal)
 *                                                                     │
 *                                                                     ▼
 *                                                                 template
 *
 * Les signals décrivent l'ÉTAT, RxJS gère l'ASYNCHRONE (annulation des requêtes
 * obsolètes avec switchMap). `toObservable` et `toSignal` font le pont entre les deux.
 */
@Component({
  selector: 'app-book-list',
  imports: [
    RouterLink,
    MatTableModule,
    MatSortModule,
    MatPaginatorModule,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
    MatProgressSpinnerModule,
    PageHeader,
    EmptyState,
    BookFilters,
    GenreLabelPipe,
    FullNamePipe,
  ],
  templateUrl: './book-list.html',
  styleUrl: './book-list.scss',
})
export class BookList {
  private readonly bookService = inject(BookService);
  private readonly confirm = inject(ConfirmService);
  private readonly notifications = inject(NotificationService);
  private readonly router = inject(Router);
  protected readonly auth = inject(AuthService);
  protected readonly readingList = inject(ReadingListService);

  /**
   * Query param `?genre=ROMAN` (utilisé par le graphique du tableau de bord).
   * Grâce à `withComponentInputBinding()`, le routeur le place dans cet input.
   */
  readonly genre = input<string>();

  /**
   * `linkedSignal` : un signal MODIFIABLE dont la valeur est RECALCULÉE quand sa source
   * change. Ici : les filtres valent d'abord le genre de l'URL, puis l'enfant
   * `<app-book-filters>` les modifie avec `.set()`. Si le query param change, on repart
   * de la valeur calculée.
   */
  protected readonly filters = linkedSignal<BookFilterValue>(() => ({
    query: '',
    genre: toGenre(this.genre()),
    onlyAvailable: false,
  }));

  protected readonly sort = signal<Sort>({ active: 'title', direction: 'asc' });
  protected readonly pageSize = signal(10);

  /**
   * L'index de page revient à 0 dès que les filtres ou le tri changent (sinon on pourrait
   * rester sur la page 4 d'un résultat qui n'en a plus qu'une). Encore un `linkedSignal`.
   */
  protected readonly pageIndex = linkedSignal({
    source: () => ({ filters: this.filters(), sort: this.sort() }),
    computation: () => 0,
  });

  /** Incrémenté pour forcer un rechargement (après une suppression). */
  private readonly reloadTick = signal(0);

  private readonly criteria = computed<BookCriteria>(() => {
    this.reloadTick(); // lu uniquement pour créer une dépendance
    return {
      ...this.filters(),
      pageIndex: this.pageIndex(),
      pageSize: this.pageSize(),
      sortField: this.sort().active as keyof Book,
      sortDirection: this.sort().direction,
    };
  });

  protected readonly loading = signal(false);

  protected readonly page = toSignal(
    toObservable(this.criteria).pipe(
      tap(() => this.loading.set(true)),
      // switchMap ANNULE la requête précédente si de nouveaux critères arrivent avant sa
      // réponse : on n'affiche jamais un résultat périmé.
      switchMap((criteria) =>
        this.bookService.search(criteria).pipe(
          // Sans ce catchError, une erreur HTTP terminerait le flux pour toujours :
          // la table ne se mettrait plus jamais à jour.
          catchError(() => of(emptyPage<Book>())),
          finalize(() => this.loading.set(false)),
        ),
      ),
    ),
    { initialValue: emptyPage<Book>() },
  );

  /** Les colonnes affichées dépendent du rôle : `computed` se met à jour tout seul. */
  protected readonly columns = computed(() => {
    const base = ['title', 'genre', 'publicationYear', 'availableCopies', 'list'];
    return this.auth.isLibrarian() ? [...base, 'actions'] : base;
  });

  protected onFiltersChange(value: BookFilterValue): void {
    this.filters.set(value);
  }

  protected onSort(sort: Sort): void {
    this.sort.set(sort);
  }

  protected onPage(event: PageEvent): void {
    this.pageSize.set(event.pageSize);
    this.pageIndex.set(event.pageIndex);
  }

  protected open(book: Book): void {
    void this.router.navigate(['/books', book.id]);
  }

  protected toggleReadingList(book: Book, event: Event): void {
    event.stopPropagation(); // sinon le clic remonte à la ligne et ouvre la fiche
    this.readingList.toggle(book);
  }

  /**
   * Suppression avec confirmation. `async` permet d'écrire `await` sur la Promise renvoyée
   * par `ConfirmService.ask()`, comme du code synchrone.
   */
  protected async remove(book: Book, event: Event): Promise<void> {
    event.stopPropagation();
    const confirmed = await this.confirm.ask({
      title: 'Supprimer ce livre ?',
      message: `« ${book.title} » sera définitivement supprimé du catalogue.`,
      confirmLabel: 'Supprimer',
      danger: true,
    });
    if (!confirmed) {
      return;
    }
    this.bookService.delete(book.id).subscribe(() => {
      this.notifications.success(`« ${book.title} » a été supprimé.`);
      this.readingList.remove(book.id);
      this.reloadTick.update((n) => n + 1);
    });
  }
}

/** Convertit un query param texte en Genre, ou `null` s'il est absent ou inconnu. */
function toGenre(value: string | undefined): Genre | null {
  return GENRES.includes(value as Genre) ? (value as Genre) : null;
}
