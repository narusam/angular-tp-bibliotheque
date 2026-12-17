import { computed, inject, Injectable, signal } from '@angular/core';
import { finalize, Observable, tap } from 'rxjs';
import { AuthorService } from '../../core/api/author.service';
import { Author, AuthorDraft } from '../../core/models';

/**
 * « Store » de la fonctionnalité Auteurs : l'état partagé entre la liste (panneau de
 * gauche) et la fiche (panneau de droite), qui sont des composants FRÈRES.
 *
 * Quand la fiche modifie un auteur, la liste doit se mettre à jour. Plutôt que de faire
 * remonter un événement jusqu'au parent puis redescendre, les deux lisent le même store.
 *
 * Ce service n'a PAS `providedIn: 'root'` : il est fourni dans `authors.routes.ts`
 * (`providers: [AuthorStore]`). Il n'existe donc que pour la section /authors : c'est
 * l'**injection hiérarchique**. Le reste de l'application ne le voit pas.
 */
@Injectable()
export class AuthorStore {
  private readonly api = inject(AuthorService);

  private readonly _authors = signal<Author[]>([]);
  readonly loading = signal(false);
  readonly search = signal('');

  readonly authors = this._authors.asReadonly();

  /** Filtrage local : pas besoin d'appeler le serveur pour 15 auteurs. */
  readonly filtered = computed(() => {
    const term = this.search().trim().toLowerCase();
    return this._authors().filter((a) =>
      `${a.firstName} ${a.lastName} ${a.nationality}`.toLowerCase().includes(term),
    );
  });

  load(): void {
    this.loading.set(true);
    this.api
      .getAll()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe((authors) => this._authors.set(authors));
  }

  /**
   * Les méthodes d'écriture renvoient l'Observable : c'est l'appelant qui s'abonne (et qui
   * peut donc réagir au succès : naviguer, notifier...). `tap` met à jour l'état local
   * sans recharger toute la liste depuis le serveur.
   */
  create(draft: AuthorDraft): Observable<Author> {
    return this.api
      .create(draft)
      .pipe(tap((created) => this._authors.update((list) => sortByName([...list, created]))));
  }

  update(id: number, draft: AuthorDraft): Observable<Author> {
    return this.api
      .update(id, draft)
      .pipe(
        tap((updated) =>
          this._authors.update((list) => sortByName(list.map((a) => (a.id === id ? updated : a)))),
        ),
      );
  }

  remove(id: number): Observable<void> {
    return this.api
      .delete(id)
      .pipe(tap(() => this._authors.update((list) => list.filter((a) => a.id !== id))));
  }
}

function sortByName(authors: Author[]): Author[] {
  return [...authors].sort((a, b) => a.lastName.localeCompare(b.lastName, 'fr'));
}
