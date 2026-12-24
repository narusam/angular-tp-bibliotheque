import { Injectable } from '@angular/core';
import { MOCK_DATA, MockData } from './mock-data';

export type CollectionName = keyof MockData;

/** Ce que toutes nos lignes ont en commun : un id, et des champs qu'on lit par leur nom. */
export type Row = { id: number } & Record<string, unknown>;

/**
 * Une mini base de données en mémoire, utilisée par `mockApiInterceptor`.
 *
 * Les données vivent dans l'onglet du navigateur : un rechargement de la page (F5) remet
 * les données de départ. C'est voulu, on peut tout casser sans risque.
 */
@Injectable({ providedIn: 'root' })
export class MockDatabase {
  // structuredClone : on travaille sur une COPIE, pour ne jamais modifier MOCK_DATA.
  private readonly data = structuredClone(MOCK_DATA) as unknown as Record<CollectionName, Row[]>;

  all(name: CollectionName): Row[] {
    // Encore une copie : comme avec un vrai serveur, modifier l'objet reçu dans un
    // composant ne doit pas modifier la base.
    return structuredClone(this.data[name]);
  }

  find(name: CollectionName, id: number): Row | undefined {
    return this.all(name).find((row) => row.id === id);
  }

  insert(name: CollectionName, values: object): Row {
    // Le « serveur » choisit l'id, comme le ferait un @GeneratedValue avec JPA.
    const id = Math.max(0, ...this.data[name].map((row) => row.id)) + 1;
    const created: Row = { ...structuredClone(values), id };
    this.data[name].push(created);
    return structuredClone(created);
  }

  /** PUT : la ligne est remplacée entièrement. */
  replace(name: CollectionName, id: number, values: object): Row {
    return this.write(name, id, { ...structuredClone(values), id });
  }

  /** PATCH : seuls les champs envoyés changent. */
  patch(name: CollectionName, id: number, changes: object): Row {
    const current = this.data[name].find((row) => row.id === id);
    return this.write(name, id, { ...current, ...structuredClone(changes), id });
  }

  /** Supprime une ligne et celles qui en dépendent (équivalent d'un ON DELETE CASCADE). */
  remove(name: CollectionName, id: number): void {
    this.data[name] = this.data[name].filter((row) => row.id !== id);

    if (name === 'authors') {
      this.data.books
        .filter((book) => book['authorId'] === id)
        .forEach((book) => this.remove('books', book.id));
    }
    if (name === 'books') {
      this.data.loans = this.data.loans.filter((loan) => loan['bookId'] !== id);
    }
    if (name === 'members') {
      this.data.loans = this.data.loans.filter((loan) => loan['memberId'] !== id);
    }
  }

  private write(name: CollectionName, id: number, row: Row): Row {
    this.data[name] = this.data[name].map((existing) => (existing.id === id ? row : existing));
    return structuredClone(row);
  }
}
