import { Book } from './book.model';
import { Member } from './member.model';

export type LoanStatus = 'EN_COURS' | 'EN_RETARD' | 'RENDU';

export const LOAN_STATUS_LABELS: Record<LoanStatus, string> = {
  EN_COURS: 'En cours',
  EN_RETARD: 'En retard',
  RENDU: 'Rendu',
};

export interface Loan {
  id: number;
  bookId: number;
  memberId: number;
  loanDate: string; // AAAA-MM-JJ
  dueDate: string; // AAAA-MM-JJ
  returnDate: string | null; // null tant que le livre n'est pas rendu
  status: LoanStatus;
  /** Présents avec `?_expand=book&_expand=member`. */
  book?: Book;
  member?: Member;
}

export type LoanDraft = Omit<Loan, 'id' | 'book' | 'member'>;

/**
 * Le statut stocké en base peut être « périmé » : un prêt EN_COURS dont la date de retour
 * est passée est en réalité EN_RETARD. On recalcule donc le statut côté client.
 * C'est une fonction pure (pas d'effet de bord) : facile à tester et à réutiliser.
 */
export function effectiveStatus(loan: Loan, today = todayIso()): LoanStatus {
  if (loan.returnDate) {
    return 'RENDU';
  }
  // Les dates ISO se comparent correctement comme des chaînes : '2026-12-01' < '2026-12-17'.
  return loan.dueDate < today ? 'EN_RETARD' : 'EN_COURS';
}

/** Date du jour au format ISO local (sans décalage UTC). */
export function todayIso(): string {
  return toIsoDate(new Date());
}

/** Convertit un objet Date en chaîne `AAAA-MM-JJ` (fuseau local). */
export function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Ajoute un nombre de jours à une date ISO et renvoie une date ISO. */
export function addDays(iso: string, days: number): string {
  const date = new Date(`${iso}T00:00:00`);
  date.setDate(date.getDate() + days);
  return toIsoDate(date);
}
