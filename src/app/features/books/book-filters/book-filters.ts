import { Component, DestroyRef, inject, input, OnInit, output } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { Genre, GENRES } from '../../../core/models';
import { GenreLabelPipe } from '../../../shared/pipes/genre-label.pipe';

/** Valeur des filtres échangée entre ce composant et son parent. */
export interface BookFilterValue {
  query: string;
  genre: Genre | null;
  onlyAvailable: boolean;
}

/**
 * Barre de filtres de la liste des livres : un composant ENFANT de `BookList`.
 *
 * Communication :
 * - parent → enfant : `value` (input) donne les filtres de départ ;
 * - enfant → parent : `valueChange` (output) prévient le parent à chaque changement.
 *
 * L'enfant ne sait PAS ce que le parent fait des filtres (appel HTTP, tri local...).
 * Il est donc réutilisable et facile à tester.
 */
@Component({
  selector: 'app-book-filters',
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatSlideToggleModule,
    MatIconModule,
    MatButtonModule,
    GenreLabelPipe,
  ],
  template: `
    <form class="filters" [formGroup]="form">
      <mat-form-field class="filters__search" subscriptSizing="dynamic">
        <mat-label>Rechercher</mat-label>
        <mat-icon matPrefix>search</mat-icon>
        <input matInput formControlName="query" placeholder="Titre, résumé, ISBN..." />
      </mat-form-field>

      <mat-form-field subscriptSizing="dynamic">
        <mat-label>Genre</mat-label>
        <mat-select formControlName="genre">
          <mat-option [value]="null">Tous les genres</mat-option>
          @for (genre of genres; track genre) {
            <mat-option [value]="genre">{{ genre | genreLabel }}</mat-option>
          }
        </mat-select>
      </mat-form-field>

      <mat-slide-toggle formControlName="onlyAvailable">Disponibles uniquement</mat-slide-toggle>

      <button mat-button type="button" (click)="reset()">
        <mat-icon>filter_alt_off</mat-icon>
        Réinitialiser
      </button>
    </form>
  `,
  styles: `
    .filters {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 1rem;
      margin-bottom: 1rem;
    }
    .filters__search {
      flex: 1 1 280px;
    }
  `,
})
export class BookFilters implements OnInit {
  readonly value = input.required<BookFilterValue>();
  readonly valueChange = output<BookFilterValue>();

  protected readonly genres = GENRES;

  private readonly fb = inject(NonNullableFormBuilder);
  private readonly destroyRef = inject(DestroyRef);

  /**
   * `NonNullableFormBuilder` : `reset()` remet chaque champ à sa valeur INITIALE au lieu de
   * `null`. Le type du formulaire est inféré : `query` est un `FormControl<string>`.
   */
  protected readonly form = this.fb.group({
    query: '',
    genre: this.fb.control<Genre | null>(null),
    onlyAvailable: false,
  });

  /**
   * `ngOnInit` et pas le constructeur : les `input()` ne sont pas encore renseignés dans le
   * constructeur. Ils le sont au moment de `ngOnInit`.
   */
  ngOnInit(): void {
    this.form.setValue(this.value(), { emitEvent: false });

    this.form.valueChanges
      .pipe(
        // Attend 300 ms sans frappe avant d'émettre : évite une requête par touche.
        debounceTime(300),
        // N'émet pas si rien n'a vraiment changé (ex. on retape la même lettre).
        distinctUntilChanged((a, b) => JSON.stringify(a) === JSON.stringify(b)),
        // Se désabonne à la destruction du composant. Hors du constructeur, il faut lui
        // passer le DestroyRef explicitement.
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(() => this.valueChange.emit(this.form.getRawValue()));
  }

  protected reset(): void {
    this.form.reset(); // revient à '', null, false grâce au NonNullableFormBuilder
  }
}
