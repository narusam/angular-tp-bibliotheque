/**
 * Un auteur, tel que renvoyé par GET /api/authors.
 *
 * On décrit les données du backend avec des `interface` : elles n'existent qu'à la
 * compilation (aucun code JavaScript généré) et servent uniquement au typage.
 */
export interface Author {
  id: number;
  firstName: string;
  lastName: string;
  nationality: string;
  birthYear: number;
}

/**
 * Données envoyées pour créer un auteur : tout sauf l'id, que le serveur génère.
 * `Omit<T, K>` est un type utilitaire TypeScript qui retire des propriétés d'un type.
 */
export type AuthorDraft = Omit<Author, 'id'>;
