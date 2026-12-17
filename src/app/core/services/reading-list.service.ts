import { computed, effect, Injectable, signal } from '@angular/core';
import { Book } from '../models';

const STORAGE_KEY = 'bibliotheque.reading-list';

/** Ce qu'on garde d'un livre dans la liste : le strict nécessaire pour l'afficher. */
export interface ReadingListItem {
  id: number;
  title: string;
  author: string;
}

/**
 * « Ma liste de lecture » : un **état partagé** entre des composants qui ne se connaissent pas.
 *
 * - La table des livres ajoute / retire des livres ;
 * - le badge de la barre d'outils affiche le nombre de livres ;
 * - la page « Ma liste » affiche et vide la liste.
 *
 * Ces composants ne sont ni parent ni enfant l'un de l'autre : `input()` / `output()` ne
 * peuvent pas les relier. Un service singleton contenant des signals est la solution la
 * plus simple en Angular moderne (c'est la communication « fils ↔ fils » / « cousins »).
 */
@Injectable({ providedIn: 'root' })
export class ReadingListService {
  private readonly _items = signal<ReadingListItem[]>(this.load());

  readonly items = this._items.asReadonly();
  readonly count = computed(() => this._items().length);
  /** Un Set pour savoir en O(1) si un livre est déjà dans la liste. */
  readonly ids = computed(() => new Set(this._items().map((item) => item.id)));

  constructor() {
    // Persistance automatique : chaque changement de la liste est sauvegardé.
    effect(() => localStorage.setItem(STORAGE_KEY, JSON.stringify(this._items())));
  }

  has(bookId: number): boolean {
    return this.ids().has(bookId);
  }

  toggle(book: Book): void {
    if (this.has(book.id)) {
      this.remove(book.id);
    } else {
      const author = book.author ? `${book.author.firstName} ${book.author.lastName}` : '';
      // On crée un NOUVEAU tableau (immutabilité) : un signal ne détecte un changement que
      // si la référence change. `push()` sur l'ancien tableau ne déclencherait rien.
      this._items.update((items) => [...items, { id: book.id, title: book.title, author }]);
    }
  }

  remove(bookId: number): void {
    this._items.update((items) => items.filter((item) => item.id !== bookId));
  }

  clear(): void {
    this._items.set([]);
  }

  private load(): ReadingListItem[] {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]') as ReadingListItem[];
    } catch {
      return []; // valeur corrompue : on repart d'une liste vide
    }
  }
}
