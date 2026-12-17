import { FormControl, FormGroup } from '@angular/forms';
import { firstValueFrom, Observable, of } from 'rxjs';
import { LibraryValidators } from './library-validators';

/**
 * Un validateur est une fonction pure : on le teste sans TestBed, simplement en lui donnant
 * un FormControl et en regardant ce qu'il renvoie.
 */
describe('LibraryValidators', () => {
  describe('isbn', () => {
    const validate = LibraryValidators.isbn();

    it('accepte un ISBN-13 avec ou sans tirets', () => {
      expect(validate(new FormControl('978-2-07-036822-8'))).toBeNull();
      expect(validate(new FormControl('9782070368228'))).toBeNull();
    });

    it('refuse un format invalide', () => {
      expect(validate(new FormControl('123-456'))).toEqual({ isbn: true });
      expect(validate(new FormControl('977-2-07-036822-8'))).toEqual({ isbn: true });
    });

    it('laisse passer un champ vide (rôle de Validators.required)', () => {
      expect(validate(new FormControl(''))).toBeNull();
    });
  });

  it('notInFuture refuse une année future', () => {
    const next = new Date().getFullYear() + 1;
    expect(LibraryValidators.notInFuture()(new FormControl(next))).toEqual({
      notInFuture: { max: next - 1 },
    });
    expect(LibraryValidators.notInFuture()(new FormControl(1990))).toBeNull();
  });

  it('availableNotAboveTotal compare deux champs du groupe', () => {
    const group = new FormGroup(
      { available: new FormControl(5), total: new FormControl(2) },
      { validators: LibraryValidators.availableNotAboveTotal('available', 'total') },
    );
    expect(group.hasError('copiesExceeded')).toBe(true);

    group.controls.available.setValue(2);
    expect(group.valid).toBe(true);
  });

  it('dateOrder exige une date de fin après la date de début', () => {
    const validate = LibraryValidators.dateOrder('start', 'end');
    const group = (start: string, end: string) =>
      new FormGroup({ start: new FormControl(start), end: new FormControl(end) });

    expect(validate(group('2026-12-10', '2026-12-01'))).toEqual({ dateOrder: true });
    expect(validate(group('2026-12-01', '2026-12-10'))).toBeNull();
  });

  describe('uniqueValue (asynchrone)', () => {
    // Faux appel HTTP : renvoie un livre d'id 7 pour l'ISBN « pris ».
    const lookup = (value: string): Observable<{ id: number }[]> =>
      of(value === 'pris' ? [{ id: 7 }] : []);

    it('signale une valeur déjà utilisée par un autre élément', async () => {
      const validate = LibraryValidators.uniqueValue(lookup, () => null);
      const result = await firstValueFrom(validate(new FormControl('pris')) as Observable<unknown>);
      expect(result).toEqual({ alreadyUsed: true });
    });

    it("ignore l'élément en cours de modification", async () => {
      const validate = LibraryValidators.uniqueValue(lookup, () => 7);
      const result = await firstValueFrom(validate(new FormControl('pris')) as Observable<unknown>);
      expect(result).toBeNull();
    });
  });
});
