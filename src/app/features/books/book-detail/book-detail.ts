import { DatePipe } from '@angular/common';
import { Component, computed, inject, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatTabsModule } from '@angular/material/tabs';
import { RouterLink } from '@angular/router';
import { map, switchMap } from 'rxjs';
import { BookService } from '../../../core/api/book.service';
import { LoanService } from '../../../core/api/loan.service';
import { Book, effectiveStatus, Loan } from '../../../core/models';
import { AuthService } from '../../../core/services/auth.service';
import { ReadingListService } from '../../../core/services/reading-list.service';
import { ChartDatum } from '../../../shared/components/chart.model';
import { DonutChart } from '../../../shared/components/donut-chart/donut-chart';
import { EmptyState } from '../../../shared/components/empty-state/empty-state';
import { LoanStatusChip } from '../../../shared/components/loan-status-chip/loan-status-chip';
import { FullNamePipe } from '../../../shared/pipes/full-name.pipe';
import { GenreLabelPipe } from '../../../shared/pipes/genre-label.pipe';

/** Un prêt avec son statut recalculé. */
interface LoanRow extends Loan {
  effective: ReturnType<typeof effectiveStatus>;
}

/**
 * Fiche d'un livre : page **multi-panneaux**.
 *
 * - Le livre arrive déjà chargé par `bookResolver` (input `book`).
 * - Les panneaux secondaires (historique, même auteur) chargent LEURS données
 *   eux-mêmes, en parallèle. On ne bloque pas la navigation pour des infos secondaires :
 *   c'est le bon équilibre entre resolver et chargement dans le composant.
 */
@Component({
  selector: 'app-book-detail',
  imports: [
    RouterLink,
    DatePipe,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatTabsModule,
    MatListModule,
    DonutChart,
    EmptyState,
    LoanStatusChip,
    GenreLabelPipe,
    FullNamePipe,
  ],
  templateUrl: './book-detail.html',
  styleUrl: './book-detail.scss',
})
export class BookDetail {
  private readonly loanService = inject(LoanService);
  private readonly bookService = inject(BookService);
  protected readonly auth = inject(AuthService);
  protected readonly readingList = inject(ReadingListService);

  /** Rempli par le resolver (clé `book` dans `resolve: { book: bookResolver }`). */
  readonly book = input.required<Book>();

  /**
   * Historique des prêts du livre.
   * `toObservable(this.book)` émet à chaque changement de l'input : si on navigue d'un
   * livre à un autre sans quitter la page (lien « Du même auteur »), le composant est
   * RÉUTILISÉ par le routeur, seul l'input change, et l'historique est rechargé.
   */
  protected readonly loans = toSignal(
    toObservable(this.book).pipe(
      switchMap((book) => this.loanService.getByBook(book.id)),
      map((loans) => loans.map((l): LoanRow => ({ ...l, effective: effectiveStatus(l) }))),
    ),
    { initialValue: [] as LoanRow[] },
  );

  protected readonly sameAuthor = toSignal(
    toObservable(this.book).pipe(
      switchMap((book) =>
        this.bookService
          .getByAuthor(book.authorId)
          .pipe(map((books) => books.filter((b) => b.id !== book.id))),
      ),
    ),
    { initialValue: [] as Book[] },
  );

  /** Données du graphique « disponibilité ». */
  protected readonly availability = computed<ChartDatum[]>(() => {
    const b = this.book();
    return [
      { label: 'Disponibles', value: b.availableCopies },
      { label: 'Empruntés', value: b.totalCopies - b.availableCopies },
    ];
  });

  /** Initiales pour la « couverture » générée. */
  protected readonly initials = computed(() =>
    this.book()
      .title.split(/\s+/)
      .filter((w) => w.length > 2)
      .slice(0, 2)
      .map((w) => w[0].toUpperCase())
      .join(''),
  );
}
