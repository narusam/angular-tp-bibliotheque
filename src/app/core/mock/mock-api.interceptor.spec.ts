import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { AuthorService } from '../api/author.service';
import { BookService } from '../api/book.service';
import { LoanService } from '../api/loan.service';
import { mockApiInterceptor } from './mock-api.interceptor';

/** On teste à travers les vrais services : c'est leur contrat qui doit tenir. */
describe('mockApiInterceptor', () => {
  let books: BookService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([mockApiInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    books = TestBed.inject(BookService);
  });

  it('filtre, trie, pagine et joint l’auteur', async () => {
    const page = await firstValueFrom(
      books.search({
        query: '',
        genre: 'SCIENCE_FICTION',
        onlyAvailable: true,
        pageIndex: 0,
        pageSize: 2,
        sortField: 'publicationYear',
        sortDirection: 'asc',
      }),
    );

    expect(page.items.length).toBe(2);
    expect(page.total).toBeGreaterThan(2); // le total ignore la pagination
    expect(page.items[0].publicationYear).toBeLessThanOrEqual(page.items[1].publicationYear);
    expect(page.items.every((b) => b.genre === 'SCIENCE_FICTION' && b.availableCopies > 0)).toBe(
      true,
    );
    expect(page.items[0].author?.id).toBe(page.items[0].authorId);
  });

  it('crée, modifie puis supprime une ligne', async () => {
    const { id: _, author: __, ...draft } = await firstValueFrom(books.getById(1));

    const created = await firstValueFrom(books.create({ ...draft, title: 'Nouveau' }));
    await firstValueFrom(books.patch(created.id, { pages: 42 }));
    expect(await firstValueFrom(books.getById(created.id))).toMatchObject({
      title: 'Nouveau',
      pages: 42,
    });

    await firstValueFrom(books.delete(created.id));
    await expect(firstValueFrom(books.getById(created.id))).rejects.toMatchObject({ status: 404 });
  });

  it('joint les enfants et supprime en cascade', async () => {
    const authors = TestBed.inject(AuthorService);
    const loans = TestBed.inject(LoanService);
    const hugo = await firstValueFrom(authors.getWithBooks(1));
    expect(hugo.books.length).toBeGreaterThan(0);

    await firstValueFrom(books.delete(1));
    expect(await firstValueFrom(loans.getByBook(1))).toEqual([]);
  });

  it('laisse partir sur le réseau les autres URL, dont celles du labo RxJS', () => {
    const http = TestBed.inject(HttpTestingController);
    TestBed.inject(HttpClient).get('/api/lab/books').subscribe();
    http.expectOne('/api/lab/books').flush([]);
    http.verify();
  });
});
