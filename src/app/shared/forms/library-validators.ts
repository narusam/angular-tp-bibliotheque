import { AbstractControl, AsyncValidatorFn, ValidationErrors, ValidatorFn } from '@angular/forms';
import { map, Observable, of, switchMap, timer } from 'rxjs';

/**
 * Validateurs personnalisés pour les formulaires réactifs.
 *
 * Un validateur est une fonction `(control) => ValidationErrors | null` :
 * - `null` = valide ;
 * - un objet `{ cleErreur: details }` = invalide. La clé est testée dans le template
 *   avec `control.hasError('cleErreur')`.
 *
 * On écrit des « fabriques » (fonctions qui RENVOIENT un validateur) pour pouvoir les
 * paramétrer, comme les validateurs d'Angular : `Validators.min(1)`.
 */
export class LibraryValidators {
  /**
   * ISBN-13 au format 978-x-xx-xxxxxx-x (tirets facultatifs), préfixe 978 ou 979.
   * On ne valide pas la clé de contrôle pour rester simple.
   */
  static isbn(): ValidatorFn {
    return (control: AbstractControl<string>): ValidationErrors | null => {
      const value = control.value?.trim();
      if (!value) {
        return null; // champ vide : c'est le rôle de Validators.required, pas le nôtre
      }
      const digits = value.replace(/-/g, '');
      const valid = /^97[89]\d{10}$/.test(digits);
      return valid ? null : { isbn: true };
    };
  }

  /** L'année ne peut pas être dans le futur. */
  static notInFuture(): ValidatorFn {
    return (control: AbstractControl<number | null>): ValidationErrors | null => {
      const year = control.value;
      const max = new Date().getFullYear();
      return year != null && year > max ? { notInFuture: { max } } : null;
    };
  }

  /**
   * Validateur de **groupe** (« cross-field ») : il compare deux champs du même FormGroup.
   * On l'attache au groupe, pas au champ : `fb.group({...}, { validators: [...] })`.
   * L'erreur se trouve alors sur le groupe : `form.hasError('copiesExceeded')`.
   */
  static availableNotAboveTotal(availableKey: string, totalKey: string): ValidatorFn {
    return (group: AbstractControl): ValidationErrors | null => {
      const available = group.get(availableKey)?.value as number | null;
      const total = group.get(totalKey)?.value as number | null;
      if (available == null || total == null) {
        return null;
      }
      return available > total ? { copiesExceeded: { available, total } } : null;
    };
  }

  /**
   * Validateur de groupe : la date de fin doit être STRICTEMENT après la date de début.
   * Accepte des objets Date (datepicker) ou des chaînes ISO.
   */
  static dateOrder(startKey: string, endKey: string): ValidatorFn {
    return (group: AbstractControl): ValidationErrors | null => {
      const start = group.get(startKey)?.value as Date | string | null;
      const end = group.get(endKey)?.value as Date | string | null;
      if (!start || !end) {
        return null;
      }
      return new Date(end).getTime() <= new Date(start).getTime() ? { dateOrder: true } : null;
    };
  }

  /**
   * Validateur **asynchrone** : interroge le serveur pour savoir si une valeur est déjà prise.
   *
   * - `lookup` est la fonction qui appelle l'API (on l'injecte en paramètre : le validateur
   *   ne dépend d'aucun service, il est donc facile à tester) ;
   * - `timer(400)` + `switchMap` = « debounce » : Angular désabonne l'ancien Observable à
   *   chaque frappe, donc seule la dernière valeur, 400 ms après la dernière touche,
   *   déclenche vraiment une requête ;
   * - `currentId` permet d'ignorer l'élément qu'on est en train de modifier.
   *
   * Pendant la vérification, `control.status === 'PENDING'` (on peut afficher un spinner).
   */
  static uniqueValue(
    lookup: (value: string) => Observable<{ id: number }[]>,
    currentId: () => number | null,
  ): AsyncValidatorFn {
    return (control: AbstractControl<string>): Observable<ValidationErrors | null> => {
      const value = control.value?.trim();
      if (!value) {
        return of(null);
      }
      return timer(400).pipe(
        switchMap(() => lookup(value)),
        map((matches) =>
          matches.some((item) => item.id !== currentId()) ? { alreadyUsed: true } : null,
        ),
      );
    };
  }
}
