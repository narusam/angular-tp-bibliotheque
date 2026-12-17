/** Une donnée de graphique : un libellé, une valeur, et une clé optionnelle (ex. le genre). */
export interface ChartDatum {
  label: string;
  value: number;
  key?: string;
}

/** Palette de la charte graphique (variables CSS définies dans `styles.scss`). */
export const CHART_COLORS = [
  'var(--app-chart-1)',
  'var(--app-chart-2)',
  'var(--app-chart-3)',
  'var(--app-chart-4)',
  'var(--app-chart-5)',
  'var(--app-chart-6)',
  'var(--app-chart-7)',
  'var(--app-chart-8)',
  'var(--app-chart-9)',
];
