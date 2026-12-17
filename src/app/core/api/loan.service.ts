import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable, switchMap } from 'rxjs';
import { Loan, LoanDraft, todayIso } from '../models';
import { API_URL } from './api-url.token';
import { BookService } from './book.service';

@Injectable({ providedIn: 'root' })
export class LoanService {
  private readonly http = inject(HttpClient);
  private readonly books = inject(BookService);
  private readonly url = `${inject(API_URL)}/loans`;

  /** Tous les prêts, avec le livre et le membre joints. */
  getAll(): Observable<Loan[]> {
    // `_expand` apparaît deux fois : HttpParams.append ajoute une valeur sans remplacer.
    const params = new HttpParams()
      .append('_expand', 'book')
      .append('_expand', 'member')
      .set('_sort', 'loanDate')
      .set('_order', 'desc');
    return this.http.get<Loan[]>(this.url, { params });
  }

  getByBook(bookId: number): Observable<Loan[]> {
    return this.http.get<Loan[]>(this.url, {
      params: { bookId, _expand: 'member', _sort: 'loanDate', _order: 'desc' },
    });
  }

  getByMember(memberId: number): Observable<Loan[]> {
    return this.http.get<Loan[]>(this.url, {
      params: { memberId, _expand: 'book', _sort: 'loanDate', _order: 'desc' },
    });
  }

  /**
   * Créer un prêt = 2 appels qui doivent se suivre :
   * 1. POST /loans ; 2. décrémenter les exemplaires disponibles du livre.
   *
   * `switchMap` enchaîne un deuxième Observable quand le premier émet. Un vrai backend
   * ferait les deux dans une transaction : c'est un bon exemple de logique qui
   * devrait migrer côté Spring Boot plus tard.
   */
  create(draft: LoanDraft, availableCopies: number): Observable<Loan> {
    return this.http.post<Loan>(this.url, draft).pipe(
      switchMap(
        (loan) =>
          this.books
            .patch(draft.bookId, { availableCopies: availableCopies - 1 })
            .pipe(map(() => loan)), // on renvoie le prêt créé, pas le livre
      ),
    );
  }

  /** Retour d'un livre : on marque le prêt RENDU puis on rend l'exemplaire disponible. */
  returnLoan(loan: Loan): Observable<Loan> {
    const changes: Partial<LoanDraft> = { returnDate: todayIso(), status: 'RENDU' };
    return this.http.patch<Loan>(`${this.url}/${loan.id}`, changes).pipe(
      switchMap((updated) =>
        this.books.getById(loan.bookId).pipe(
          switchMap((book) =>
            this.books.patch(book.id, { availableCopies: book.availableCopies + 1 }),
          ),
          map(() => updated),
        ),
      ),
    );
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
