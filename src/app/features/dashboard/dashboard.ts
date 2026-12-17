import { DatePipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Router, RouterLink } from '@angular/router';
import { forkJoin, map } from 'rxjs';
import { BookService } from '../../core/api/book.service';
import { LoanService } from '../../core/api/loan.service';
import { MemberService } from '../../core/api/member.service';
import { Book, effectiveStatus, GENRE_LABELS, Genre, Loan, Member } from '../../core/models';
import { BarChart } from '../../shared/components/bar-chart/bar-chart';
import { ChartDatum } from '../../shared/components/chart.model';
import { DonutChart } from '../../shared/components/donut-chart/donut-chart';
import { PageHeader } from '../../shared/components/page-header/page-header';
import { StatCard } from '../../shared/components/stat-card/stat-card';
import { FullNamePipe } from '../../shared/pipes/full-name.pipe';

interface DashboardData {
  books: Book[];
  members: Member[];
  loans: Loan[];
}

const MONTHS = [
  'janv.',
  'févr.',
  'mars',
  'avr.',
  'mai',
  'juin',
  'juil.',
  'août',
  'sept.',
  'oct.',
  'nov.',
  'déc.',
];

/**
 * Tableau de bord : indicateurs + graphiques.
 *
 * Toutes les données viennent d'UN seul signal `data`, alimenté par `forkJoin` (3 requêtes
 * en parallèle). Chaque indicateur est un `computed` : il est calculé une seule fois et
 * mis en cache tant que `data` ne change pas.
 */
@Component({
  selector: 'app-dashboard',
  imports: [
    DatePipe,
    RouterLink,
    MatButtonModule,
    MatIconModule,
    MatListModule,
    MatProgressSpinnerModule,
    PageHeader,
    StatCard,
    BarChart,
    DonutChart,
    FullNamePipe,
  ],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard {
  private readonly router = inject(Router);
  protected readonly today = new Date();

  /**
   * `undefined` tant que les données ne sont pas arrivées : le template affiche un spinner.
   * (Pas d'`initialValue` : le type du signal est `DashboardData | undefined`.)
   */
  protected readonly data = toSignal(
    forkJoin({
      books: inject(BookService).getAll(),
      members: inject(MemberService).getAll(),
      loans: inject(LoanService).getAll(),
    }).pipe(
      // On recalcule le statut réel de chaque prêt une fois pour toutes.
      map((d): DashboardData => ({
        ...d,
        loans: d.loans.map((l) => ({ ...l, status: effectiveStatus(l) })),
      })),
    ),
  );

  protected readonly stats = computed(() => {
    const d = this.data();
    if (!d) {
      return null;
    }
    const copies = d.books.reduce((sum, b) => sum + b.totalCopies, 0);
    const available = d.books.reduce((sum, b) => sum + b.availableCopies, 0);
    return {
      books: d.books.length,
      copies,
      available,
      active: d.loans.filter((l) => l.status === 'EN_COURS').length,
      late: d.loans.filter((l) => l.status === 'EN_RETARD').length,
      members: d.members.filter((m) => m.active).length,
      occupancy: copies ? Math.round(((copies - available) / copies) * 100) : 0,
    };
  });

  /** Nombre d'emprunts sur chacun des 6 derniers mois. */
  protected readonly loansPerMonth = computed<ChartDatum[]>(() => {
    const loans = this.data()?.loans ?? [];
    const now = new Date();
    return Array.from({ length: 6 }, (_, i) => {
      const date = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
      const prefix = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      return {
        label: MONTHS[date.getMonth()],
        value: loans.filter((l) => l.loanDate.startsWith(prefix)).length,
      };
    });
  });

  /** Répartition des livres par genre (pour le donut). */
  protected readonly booksByGenre = computed<ChartDatum[]>(() => {
    const counts = new Map<Genre, number>();
    for (const book of this.data()?.books ?? []) {
      counts.set(book.genre, (counts.get(book.genre) ?? 0) + 1);
    }
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([genre, value]) => ({ label: GENRE_LABELS[genre], value, key: genre }));
  });

  /** Les 5 livres les plus empruntés. */
  protected readonly topBooks = computed<ChartDatum[]>(() => {
    const counts = new Map<string, number>();
    for (const loan of this.data()?.loans ?? []) {
      const title = loan.book?.title ?? '?';
      counts.set(title, (counts.get(title) ?? 0) + 1);
    }
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([label, value]) => ({ label: shorten(label), value }));
  });

  protected readonly lateLoans = computed(() =>
    (this.data()?.loans ?? [])
      .filter((l) => l.status === 'EN_RETARD')
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate)),
  );

  /** Réaction à l'output du donut (enfant → parent) : navigation avec query param. */
  protected openGenre(datum: ChartDatum): void {
    void this.router.navigate(['/books'], { queryParams: { genre: datum.key } });
  }
}

function shorten(text: string, max = 14): string {
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}
