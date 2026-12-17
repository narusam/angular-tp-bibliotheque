import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Author, AuthorDraft, Book } from '../models';
import { API_URL } from './api-url.token';

/** Un auteur accompagné de ses livres (réponse de `?_embed=books`). */
export interface AuthorWithBooks extends Author {
  books: Book[];
}

@Injectable({ providedIn: 'root' })
export class AuthorService {
  private readonly http = inject(HttpClient);
  private readonly url = `${inject(API_URL)}/authors`;

  getAll(): Observable<Author[]> {
    return this.http.get<Author[]>(this.url, { params: { _sort: 'lastName', _order: 'asc' } });
  }

  /** `_embed=books` : json-server ajoute le tableau des livres dont `authorId` vaut cet id. */
  getWithBooks(id: number): Observable<AuthorWithBooks> {
    return this.http.get<AuthorWithBooks>(`${this.url}/${id}`, { params: { _embed: 'books' } });
  }

  create(author: AuthorDraft): Observable<Author> {
    return this.http.post<Author>(this.url, author);
  }

  update(id: number, author: AuthorDraft): Observable<Author> {
    return this.http.put<Author>(`${this.url}/${id}`, author);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
