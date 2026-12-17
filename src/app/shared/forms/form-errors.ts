import { AbstractControl } from '@angular/forms';

/**
 * Traduit les erreurs d'un champ en un message lisible.
 *
 * Plutôt que d'écrire dix `@if (ctrl.hasError(...))` dans chaque template, on centralise
 * les messages ici. Le template devient :
 *   <mat-error>{{ errorMessage(form.controls.title) }}</mat-error>
 *
 * (Material n'affiche `<mat-error>` que si le champ est invalide ET touché.)
 */
export function errorMessage(control: AbstractControl | null): string {
  const errors = control?.errors;
  if (!errors) {
    return '';
  }
  if (errors['required']) return 'Champ obligatoire.';
  if (errors['minlength']) return `Au moins ${errors['minlength'].requiredLength} caractères.`;
  if (errors['maxlength']) return `Au plus ${errors['maxlength'].requiredLength} caractères.`;
  if (errors['min']) return `La valeur minimale est ${errors['min'].min}.`;
  if (errors['max']) return `La valeur maximale est ${errors['max'].max}.`;
  if (errors['email']) return 'Adresse e-mail invalide.';
  if (errors['pattern']) return 'Format invalide.';
  if (errors['isbn']) return 'ISBN-13 attendu (ex. 978-2-07-036822-8).';
  if (errors['notInFuture']) return `L'année ne peut pas dépasser ${errors['notInFuture'].max}.`;
  if (errors['alreadyUsed']) return 'Cette valeur est déjà utilisée.';
  if (errors['matDatepickerParse']) return 'Date invalide.';
  if (errors['matDatepickerMin']) return 'Date trop ancienne.';
  if (errors['matDatepickerMax']) return 'Date trop lointaine.';
  if (errors['notSelected']) return 'Choisis un élément dans la liste.';
  if (errors['inactiveMember']) return 'Ce membre est désactivé.';
  if (errors['unavailable']) return "Plus aucun exemplaire n'est disponible.";
  return 'Valeur invalide.';
}
