import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { Book, BookCriteria, BookDraft, Page } from '../models';
import { API_URL } from './api-url.token';

/**
 * Accès HTTP aux livres.
 *
 * - `providedIn: 'root'` : une seule instance pour toute l'application (singleton),
 *   créée à la première injection. Pas besoin de la déclarer dans `providers`.
 * - Les méthodes renvoient des `Observable` « froids » : la requête ne part que quand
 *   quelqu'un s'abonne (`subscribe`, pipe `async`, `toSignal`, `firstValueFrom`...).
 * - Le service ne garde aucun état : il traduit seulement les appels HTTP en modèles.
 */
@Injectable({ providedIn: 'root' })
export class BookService {
  // `inject()` remplace l'injection par le constructeur : plus court, et utilisable
  // dans les fonctions (guards, resolvers, intercepteurs) qui n'ont pas de constructeur.
  private readonly http = inject(HttpClient);
  private readonly url = `${inject(API_URL)}/books`;

  /**
   * Recherche paginée côté serveur.
   * Traduit nos critères en paramètres json-server : `q`, `genre`, `_page`, `_limit`, `_sort`...
   */
  search(criteria: BookCriteria): Observable<Page<Book>> {
    // HttpParams est immuable : chaque `set` renvoie un NOUVEL objet, d'où les réaffectations.
    let params = new HttpParams()
      .set('_page', criteria.pageIndex + 1) // json-server compte les pages à partir de 1
      .set('_limit', criteria.pageSize)
      .set('_expand', 'author'); // joint l'auteur à chaque livre (book.author)

    if (criteria.query.trim()) {
      params = params.set('q', criteria.query.trim()); // recherche plein texte
    }
    if (criteria.genre) {
      params = params.set('genre', criteria.genre);
    }
    if (criteria.onlyAvailable) {
      params = params.set('availableCopies_gte', 1); // opérateur json-server « >= »
    }
    if (criteria.sortField && criteria.sortDirection) {
      params = params.set('_sort', criteria.sortField).set('_order', criteria.sortDirection);
    }

    // `observe: 'response'` donne accès à la réponse complète (en-têtes compris),
    // et pas seulement au corps. On en a besoin pour lire X-Total-Count.
    return this.http.get<Book[]>(this.url, { params, observe: 'response' }).pipe(
      map((response) => ({
        items: response.body ?? [],
        total: Number(response.headers.get('X-Total-Count') ?? 0),
      })),
    );
  }

  /** Tous les livres (pour le tableau de bord, les listes déroulantes...). */
  getAll(): Observable<Book[]> {
    return this.http.get<Book[]>(this.url, { params: { _sort: 'title', _order: 'asc' } });
  }

  getById(id: number): Observable<Book> {
    return this.http.get<Book>(`${this.url}/${id}`, { params: { _expand: 'author' } });
  }

  getByAuthor(authorId: number): Observable<Book[]> {
    return this.http.get<Book[]>(this.url, { params: { authorId } });
  }

  /** Utilisé par le validateur asynchrone « ISBN déjà utilisé ». */
  findByIsbn(isbn: string): Observable<Book[]> {
    return this.http.get<Book[]>(this.url, { params: { isbn } });
  }

  create(book: BookDraft): Observable<Book> {
    return this.http.post<Book>(this.url, book);
  }

  update(id: number, book: BookDraft): Observable<Book> {
    return this.http.put<Book>(`${this.url}/${id}`, book);
  }

  /** PATCH : ne modifie que les champs envoyés (ici le nombre d'exemplaires disponibles). */
  patch(id: number, changes: Partial<BookDraft>): Observable<Book> {
    return this.http.patch<Book>(`${this.url}/${id}`, changes);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
