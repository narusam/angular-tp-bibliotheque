/**
 * Une « page » de résultats : les éléments de la page courante + le nombre total.
 * Spring Data renverrait un objet `Page<T>` (content, totalElements...) ; notre API
 * mockée renvoie un tableau et met le total dans l'en-tête HTTP `X-Total-Count`.
 * Le service traduit l'un en l'autre : les composants ne dépendent que de ce modèle.
 */
export interface Page<T> {
  items: T[];
  total: number;
}

export const emptyPage = <T>(): Page<T> => ({ items: [], total: 0 });
