import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { BookCriteria } from '../models';
import { BookService } from './book.service';

/**
 * Test d'un service HTTP avec `HttpTestingController` : aucune requête ne part vraiment.
 * On vérifie l'URL et les paramètres envoyés, puis on « répond » à la main avec `flush`.
 */
describe('BookService', () => {
  let service: BookService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(BookService);
    http = TestBed.inject(HttpTestingController);
  });

  // Vérifie qu'aucune requête inattendue n'est restée sans réponse.
  afterEach(() => http.verify());

  it('traduit les critères en paramètres json-server et lit X-Total-Count', async () => {
    const criteria: BookCriteria = {
      query: 'lune',
      genre: 'SCIENCE_FICTION',
      onlyAvailable: true,
      pageIndex: 1,
      pageSize: 5,
      sortField: 'title',
      sortDirection: 'asc',
    };

    const result = firstValueFrom(service.search(criteria));

    const req = http.expectOne((r) => r.url === '/api/books');
    expect(req.request.params.get('_page')).toBe('2'); // pageIndex 1 → page 2
    expect(req.request.params.get('_limit')).toBe('5');
    expect(req.request.params.get('q')).toBe('lune');
    expect(req.request.params.get('genre')).toBe('SCIENCE_FICTION');
    expect(req.request.params.get('availableCopies_gte')).toBe('1');
    expect(req.request.params.get('_sort')).toBe('title');

    req.flush([{ id: 11, title: 'De la Terre à la Lune' }], {
      headers: { 'X-Total-Count': '6' },
    });

    expect(await result).toEqual({
      items: [{ id: 11, title: 'De la Terre à la Lune' }],
      total: 6,
    });
  });

  it("n'envoie pas les filtres vides", () => {
    service
      .search({
        query: '  ',
        genre: null,
        onlyAvailable: false,
        pageIndex: 0,
        pageSize: 10,
        sortField: '',
        sortDirection: '',
      })
      .subscribe();

    const req = http.expectOne((r) => r.url === '/api/books');
    expect(req.request.params.has('q')).toBe(false);
    expect(req.request.params.has('genre')).toBe(false);
    expect(req.request.params.has('_sort')).toBe(false);
    req.flush([]);
  });
});
