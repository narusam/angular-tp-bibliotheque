import { Component, computed, input } from '@angular/core';
import { LOAN_STATUS_LABELS, LoanStatus } from '../../../core/models';

/** Pastille colorée pour un statut de prêt. */
@Component({
  selector: 'app-loan-status-chip',
  template: `<span class="status" [attr.data-status]="status()">{{ label() }}</span>`,
  styles: `
    .status {
      display: inline-block;
      padding: 0.15rem 0.6rem;
      border-radius: 999px;
      font: var(--mat-sys-label-medium);
      color: var(--c);
      background: color-mix(in srgb, var(--c) 14%, transparent);
    }
    [data-status='EN_COURS'] {
      --c: var(--app-chart-1);
    }
    [data-status='EN_RETARD'] {
      --c: var(--app-danger);
    }
    [data-status='RENDU'] {
      --c: var(--app-success);
    }
  `,
})
export class LoanStatusChip {
  readonly status = input.required<LoanStatus>();
  // `computed` dérivé d'un input : recalculé seulement quand `status` change.
  protected readonly label = computed(() => LOAN_STATUS_LABELS[this.status()]);
}
