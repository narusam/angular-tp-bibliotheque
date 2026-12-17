import { Pipe, PipeTransform } from '@angular/core';

/** Tout objet qui a un prénom et un nom : auteur, membre... (typage « structurel »). */
interface Named {
  firstName: string;
  lastName: string;
}

/**
 * {{ author | fullName }} → « Victor Hugo »
 * {{ author | fullName: 'reverse' }} → « HUGO Victor »
 * Exemple de pipe avec un paramètre optionnel.
 */
@Pipe({ name: 'fullName' })
export class FullNamePipe implements PipeTransform {
  transform(person: Named | null | undefined, format: 'normal' | 'reverse' = 'normal'): string {
    if (!person) {
      return '';
    }
    return format === 'reverse'
      ? `${person.lastName.toUpperCase()} ${person.firstName}`
      : `${person.firstName} ${person.lastName}`;
  }
}
