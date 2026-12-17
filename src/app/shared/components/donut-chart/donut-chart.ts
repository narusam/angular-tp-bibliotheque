import { Component, computed, input, output } from '@angular/core';
import { CHART_COLORS, ChartDatum } from '../chart.model';

interface Slice extends ChartDatum {
  color: string;
  dashArray: string;
  dashOffset: number;
  percent: number;
}

/**
 * Graphique en anneau (donut) en SVG.
 *
 * Astuce de dessin : chaque part est un cercle dont on ne trace qu'une portion du contour
 * avec `stroke-dasharray` (longueur tracée, longueur vide) et `stroke-dashoffset`
 * (où commence le trait). Aucune trigonométrie nécessaire.
 */
@Component({
  selector: 'app-donut-chart',
  template: `
    <div class="donut">
      <svg viewBox="0 0 120 120" role="img" [attr.aria-label]="ariaLabel()">
        <circle class="track" cx="60" cy="60" [attr.r]="radius" />
        @for (slice of slices(); track slice.label) {
          <circle
            class="slice"
            cx="60"
            cy="60"
            [attr.r]="radius"
            [attr.stroke]="slice.color"
            [attr.stroke-dasharray]="slice.dashArray"
            [attr.stroke-dashoffset]="slice.dashOffset"
            (click)="sliceClick.emit(slice)"
          >
            <title>{{ slice.label }} : {{ slice.value }} ({{ slice.percent }} %)</title>
          </circle>
        }
        <text x="60" y="58" class="total">{{ total() }}</text>
        <text x="60" y="74" class="caption">{{ centerLabel() }}</text>
      </svg>

      <ul class="legend">
        @for (slice of slices(); track slice.label) {
          <li (click)="sliceClick.emit(slice)">
            <span class="dot" [style.background]="slice.color"></span>
            <span class="legend__label">{{ slice.label }}</span>
            <strong>{{ slice.value }}</strong>
          </li>
        }
      </ul>
    </div>
  `,
  styles: `
    .donut {
      display: flex;
      gap: 1.5rem;
      align-items: center;
      flex-wrap: wrap;
    }
    svg {
      width: 180px;
      height: 180px;
      transform: rotate(-90deg); /* la première part commence en haut (midi) */
    }
    text {
      transform: rotate(90deg);
      transform-origin: 60px 60px;
      text-anchor: middle;
      fill: var(--mat-sys-on-surface);
    }
    .total {
      font-size: 22px;
      font-weight: 700;
    }
    .caption {
      font-size: 9px;
      fill: var(--mat-sys-on-surface-variant);
    }
    circle {
      fill: none;
      stroke-width: 18;
    }
    .track {
      stroke: var(--mat-sys-surface-container-high);
    }
    .slice {
      cursor: pointer;
      transition: stroke-width 0.2s;
    }
    .slice:hover {
      stroke-width: 22;
    }
    .legend {
      list-style: none;
      margin: 0;
      padding: 0;
      display: grid;
      gap: 0.35rem;
      flex: 1;
      min-width: 160px;
    }
    li {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      cursor: pointer;
      font: var(--mat-sys-body-medium);
    }
    .legend__label {
      flex: 1;
    }
    .dot {
      width: 10px;
      height: 10px;
      border-radius: 50%;
    }
  `,
})
export class DonutChart {
  readonly data = input.required<ChartDatum[]>();
  readonly centerLabel = input('total');
  readonly ariaLabel = input('Graphique en anneau');
  readonly sliceClick = output<ChartDatum>();

  protected readonly radius = 45;
  private readonly circumference = 2 * Math.PI * this.radius;

  protected readonly total = computed(() => this.data().reduce((sum, d) => sum + d.value, 0));

  protected readonly slices = computed<Slice[]>(() => {
    const total = this.total() || 1;
    let offset = 0; // longueur déjà occupée par les parts précédentes
    return this.data().map((d, i) => {
      const length = (d.value / total) * this.circumference;
      const slice: Slice = {
        ...d,
        color: CHART_COLORS[i % CHART_COLORS.length],
        dashArray: `${length} ${this.circumference - length}`,
        dashOffset: -offset,
        percent: Math.round((d.value / total) * 100),
      };
      offset += length;
      return slice;
    });
  });
}
