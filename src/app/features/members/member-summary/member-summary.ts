import { DatePipe } from '@angular/common';
import { Component, computed, inject, input, output } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { RouterLink } from '@angular/router';
import { map, switchMap } from 'rxjs';
import { LoanService } from '../../../core/api/loan.service';
import { effectiveStatus, Loan, LoanStatus, Member, MEMBERSHIP_LABELS } from '../../../core/models';
import { LoanStatusChip } from '../../../shared/components/loan-status-chip/loan-status-chip';
import { FullNamePipe } from '../../../shared/pipes/full-name.pipe';

type LoanWithStatus = Loan & { effective: LoanStatus };

/**
 * Panneau latéral « résumé d'un membre », ENFANT de MemberList.
 *
 * - ENTRÉE  : `member` (input) → quel membre afficher ;
 * - SORTIES : `closed` et `edit` (output) → le parent décide quoi faire (fermer le
 *   tiroir, naviguer vers le formulaire). L'enfant ne connaît ni le tiroir ni le routeur.
 *
 * L'enfant charge lui-même les prêts du membre : à chaque nouveau membre, `switchMap`
 * annule la requête du membre précédent si elle n'est pas finie.
 */
@Component({
  selector: 'app-member-summary',
  imports: [
    DatePipe,
    RouterLink,
    MatButtonModule,
    MatIconModule,
    MatListModule,
    LoanStatusChip,
    FullNamePipe,
  ],
  template: `
    @let m = member();
    <header class="head">
      <div class="avatar">{{ m.firstName[0] }}{{ m.lastName[0] }}</div>
      <div class="spacer">
        <h2>{{ m | fullName }}</h2>
        <p class="muted">
          {{ membership() }} · membre depuis {{ m.memberSince | date: 'MMMM yyyy' }}
        </p>
      </div>
      <button mat-icon-button (click)="closed.emit()" aria-label="Fermer">
        <mat-icon>close</mat-icon>
      </button>
    </header>

    <p><mat-icon inline>mail</mat-icon> {{ m.email }}</p>
    <p><mat-icon inline>call</mat-icon> {{ m.phone }}</p>
    @if (!m.active) {
      <p class="inactive"><mat-icon inline>block</mat-icon> Compte désactivé</p>
    }

    <div class="counters">
      <div>
        <strong>{{ activeCount() }}</strong
        ><span class="muted">en cours</span>
      </div>
      <div class="late">
        <strong>{{ lateCount() }}</strong
        ><span class="muted">en retard</span>
      </div>
      <div>
        <strong>{{ loans().length }}</strong
        ><span class="muted">au total</span>
      </div>
    </div>

    <h3>Derniers emprunts</h3>
    <mat-list>
      @for (loan of loans().slice(0, 6); track loan.id) {
        <mat-list-item>
          <a matListItemTitle [routerLink]="['/books', loan.bookId]">{{ loan.book?.title }}</a>
          <span matListItemLine>{{ loan.loanDate | date: 'dd/MM/yyyy' }}</span>
          <app-loan-status-chip matListItemMeta [status]="loan.effective" />
        </mat-list-item>
      } @empty {
        <p class="muted">Aucun emprunt.</p>
      }
    </mat-list>

    <button mat-flat-button class="edit" (click)="edit.emit(m)">
      <mat-icon>edit</mat-icon> Modifier ce membre
    </button>
  `,
  styles: `
    :host {
      display: block;
      padding: 1.25rem;
    }
    .head {
      display: flex;
      gap: 0.75rem;
      align-items: center;
    }
    h2 {
      margin: 0;
    }
    .avatar {
      width: 52px;
      height: 52px;
      border-radius: 50%;
      display: grid;
      place-items: center;
      font-weight: 700;
      color: var(--mat-sys-on-primary);
      background: var(--mat-sys-primary);
    }
    .counters {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 0.5rem;
      margin: 1rem 0;
    }
    .counters div {
      display: grid;
      justify-items: center;
      padding: 0.75rem;
      border-radius: 12px;
      background: var(--mat-sys-surface-container);
    }
    .counters strong {
      font-size: 1.5rem;
    }
    .late strong,
    .inactive {
      color: var(--app-danger);
    }
    .edit {
      width: 100%;
      margin-top: 1rem;
    }
  `,
})
export class MemberSummary {
  private readonly loanService = inject(LoanService);

  readonly member = input.required<Member>();
  readonly closed = output<void>();
  readonly edit = output<Member>();

  protected readonly membership = computed(() => MEMBERSHIP_LABELS[this.member().membershipType]);

  protected readonly loans = toSignal(
    toObservable(this.member).pipe(
      switchMap((m) => this.loanService.getByMember(m.id)),
      map((loans) => loans.map((l): LoanWithStatus => ({ ...l, effective: effectiveStatus(l) }))),
    ),
    { initialValue: [] as LoanWithStatus[] },
  );

  protected readonly activeCount = computed(
    () => this.loans().filter((l) => l.effective === 'EN_COURS').length,
  );
  protected readonly lateCount = computed(
    () => this.loans().filter((l) => l.effective === 'EN_RETARD').length,
  );
}
