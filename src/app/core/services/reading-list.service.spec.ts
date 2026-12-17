import { TestBed } from '@angular/core/testing';
import { Book } from '../models';
import { ReadingListService } from './reading-list.service';

describe('ReadingListService', () => {
  const book = {
    id: 5,
    title: '1984',
    author: { id: 3, firstName: 'George', lastName: 'Orwell', nationality: '', birthYear: 1903 },
  } as Book;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
  });

  it('ajoute puis retire un livre avec toggle', () => {
    const service = TestBed.inject(ReadingListService);

    service.toggle(book);
    expect(service.count()).toBe(1);
    expect(service.has(5)).toBe(true);
    expect(service.items()[0].author).toBe('George Orwell');

    service.toggle(book);
    expect(service.count()).toBe(0);
  });

  it('sauvegarde la liste dans le localStorage (effect)', () => {
    const service = TestBed.inject(ReadingListService);
    service.toggle(book);

    // Les effects s'exécutent de façon asynchrone : on force leur exécution.
    TestBed.tick();

    expect(JSON.parse(localStorage.getItem('bibliotheque.reading-list')!)).toHaveLength(1);
  });
});
