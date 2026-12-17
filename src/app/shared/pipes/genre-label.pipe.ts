import { Pipe, PipeTransform } from '@angular/core';
import { Genre, GENRE_LABELS } from '../../core/models';

/**
 * Transforme un code de genre (`SCIENCE_FICTION`) en libellé (`Science-fiction`).
 *
 * Un pipe est « pur » par défaut : Angular ne rappelle `transform` que si l'argument
 * change. C'est bien plus efficace qu'appeler une méthode dans le template, qui serait
 * réévaluée à chaque détection de changements.
 *
 * Utilisation : {{ book.genre | genreLabel }}
 */
@Pipe({ name: 'genreLabel' })
export class GenreLabelPipe implements PipeTransform {
  transform(genre: Genre | null | undefined): string {
    return genre ? (GENRE_LABELS[genre] ?? genre) : '';
  }
}
