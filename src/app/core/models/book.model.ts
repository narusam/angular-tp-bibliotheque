import { Author } from './author.model';

/**
 * Les genres possibles. Un « union type » de chaînes est plus sûr qu'un simple `string` :
 * le compilateur refuse `genre: 'Roman'` (mauvaise casse) ou une faute de frappe.
 */
export type Genre =
  | 'ROMAN'
  | 'SCIENCE_FICTION'
  | 'FABLE'
  | 'CONTE'
  | 'AVENTURE'
  | 'POLICIER'
  | 'FANTASY'
  | 'ESSAI'
  | 'POESIE';

/** Libellés lisibles, utilisés par le pipe `genreLabel` et les listes déroulantes. */
export const GENRE_LABELS: Record<Genre, string> = {
  ROMAN: 'Roman',
  SCIENCE_FICTION: 'Science-fiction',
  FABLE: 'Fable',
  CONTE: 'Conte',
  AVENTURE: 'Aventure',
  POLICIER: 'Policier',
  FANTASY: 'Fantasy',
  ESSAI: 'Essai',
  POESIE: 'Poésie',
};

/** Liste des genres, pratique pour un `@for` dans un `<mat-select>`. */
export const GENRES = Object.keys(GENRE_LABELS) as Genre[];

export interface Book {
  id: number;
  title: string;
  isbn: string;
  publicationYear: number;
  genre: Genre;
  pages: number;
  totalCopies: number;
  availableCopies: number;
  authorId: number;
  summary: string;
  /**
   * Présent seulement si on demande `?_expand=author` à json-server.
   * Le `?` rend la propriété optionnelle : il faudra la tester avant de l'utiliser.
   */
  author?: Author;
}

export type BookDraft = Omit<Book, 'id' | 'author'>;

/** Critères de recherche envoyés par la page « Livres » au service. */
export interface BookCriteria {
  query: string;
  genre: Genre | null;
  onlyAvailable: boolean;
  pageIndex: number; // commence à 0, comme MatPaginator
  pageSize: number;
  sortField: keyof Book | '';
  sortDirection: 'asc' | 'desc' | '';
}
