import { addDays, effectiveStatus, Loan } from './loan.model';

describe('effectiveStatus', () => {
  const base: Loan = {
    id: 1,
    bookId: 1,
    memberId: 1,
    loanDate: '2026-12-01',
    dueDate: '2026-12-15',
    returnDate: null,
    status: 'EN_COURS',
  };

  it('renvoie RENDU dès que returnDate est renseignée', () => {
    expect(effectiveStatus({ ...base, returnDate: '2026-12-20' }, '2026-12-31')).toBe('RENDU');
  });

  it('renvoie EN_RETARD si la date prévue est dépassée', () => {
    expect(effectiveStatus(base, '2026-12-16')).toBe('EN_RETARD');
  });

  it('renvoie EN_COURS sinon', () => {
    expect(effectiveStatus(base, '2026-12-15')).toBe('EN_COURS');
  });
});

describe('addDays', () => {
  it('gère le changement de mois et d’année', () => {
    expect(addDays('2026-12-25', 10)).toBe('2027-01-04');
  });
});
