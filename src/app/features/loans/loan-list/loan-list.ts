import { DatePipe } from '@angular/common';
import { Component, computed, inject, linkedSignal, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { LoanService } from '../../../core/api/loan.service';
import { effectiveStatus, Loan, LOAN_STATUS_LABELS, LoanStatus } from '../../../core/models';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationService } from '../../../core/services/notification.service';
import { LoanStatusChip } from '../../../shared/components/loan-status-chip/loan-status-chip';
import { PageHeader } from '../../../shared/components/page-header/page-header';
import { FullNamePipe } from '../../../shared/pipes/full-name.pipe';

type LoanRow = Loan & { effective: LoanStatus };

/**
 * Liste des emprunts : 3e façon de paginer, **100 % signals**.
 *
 *   loans ─► filtered (computed) ─► pageRows (computed, slice) ─► table
 *
 * Pas de MatTableDataSource ici : le paginator sert juste de composant visuel, on lui
 * donne la longueur et on écoute (page). Compare avec BookList (serveur) et MemberList
 * (MatTableDataSource).
 */
@Component({
  selector: 'app-loan-list',
  imports: [
    DatePipe,
    RouterLink,
    MatTableModule,
    MatPaginatorModule,
    MatChipsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
    MatProgressBarModule,
    PageHeader,
    LoanStatusChip,
    FullNamePipe,
  ],
  templateUrl: './loan-list.html',
  styleUrl: './loan-list.scss',
})
export class LoanList {
  private readonly loanService = inject(LoanService);
  private readonly notifications = inject(NotificationService);
  protected readonly auth = inject(AuthService);

  protected readonly statuses = Object.entries(LOAN_STATUS_LABELS) as [LoanStatus, string][];
  protected readonly columns = ['book', 'member', 'loanDate', 'dueDate', 'status', 'actions'];

  private readonly loans = signal<LoanRow[]>([]);
  protected readonly loading = signal(false);
  /** Statuts cochés dans les chips. Vide = tous. */
  protected readonly selectedStatuses = signal<LoanStatus[]>(['EN_COURS', 'EN_RETARD']);
  protected readonly search = signal('');
  protected readonly pageSize = signal(10);
  /** Revient à la page 0 quand un filtre change. */
  protected readonly pageIndex = linkedSignal({
    source: () => [this.selectedStatuses(), this.search()],
    computation: () => 0,
  });

  protected readonly filtered = computed(() => {
    const statuses = this.selectedStatuses();
    const term = this.search().trim().toLowerCase();
    return this.loans().filter(
      (loan) =>
        (statuses.length === 0 || statuses.includes(loan.effective)) &&
        `${loan.book?.title} ${loan.member?.firstName} ${loan.member?.lastName}`
          .toLowerCase()
          .includes(term),
    );
  });

  protected readonly pageRows = computed(() => {
    const start = this.pageIndex() * this.pageSize();
    return this.filtered().slice(start, start + this.pageSize());
  });

  /** Nombre de prêts par statut, pour les compteurs dans les chips. */
  protected readonly countByStatus = computed(() => {
    const counts: Record<LoanStatus, number> = { EN_COURS: 0, EN_RETARD: 0, RENDU: 0 };
    this.loans().forEach((l) => counts[l.effective]++);
    return counts;
  });

  constructor() {
    this.load();
  }

  private load(): void {
    this.loading.set(true);
    this.loanService
      .getAll()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe((loans) =>
        this.loans.set(loans.map((l) => ({ ...l, effective: effectiveStatus(l) }))),
      );
  }

  protected onStatusChange(value: LoanStatus[]): void {
    this.selectedStatuses.set(value);
  }

  protected onSearch(event: Event): void {
    this.search.set((event.target as HTMLInputElement).value);
  }

  protected onPage(event: PageEvent): void {
    this.pageSize.set(event.pageSize);
    this.pageIndex.set(event.pageIndex);
  }

  protected giveBack(loan: LoanRow): void {
    this.loanService.returnLoan(loan).subscribe((updated) => {
      // Mise à jour IMMUABLE d'un élément de la liste : on remplace l'objet concerné.
      this.loans.update((list) =>
        list.map((l) => (l.id === loan.id ? { ...l, ...updated, effective: 'RENDU' } : l)),
      );
      this.notifications.success(`« ${loan.book?.title} » est rendu.`);
    });
  }
}
