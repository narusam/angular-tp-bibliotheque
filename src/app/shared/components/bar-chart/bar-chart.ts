import { Component, computed, input, output } from '@angular/core';
import { ChartDatum } from '../chart.model';

/** Une barre déjà positionnée, prête à être dessinée. */
interface Bar extends ChartDatum {
  x: number;
  y: number;
  height: number;
}

/**
 * Histogramme en SVG, sans librairie externe.
 *
 * Intérêt pédagogique : tout le calcul (échelle, position des barres) est fait dans des
 * `computed()`. Quand le parent change `data`, les barres se recalculent toutes seules ;
 * le template se contente d'afficher. Pas de manipulation du DOM à la main.
 *
 * Communication enfant → parent : un clic sur une barre émet `barClick` (output).
 */
@Component({
  selector: 'app-bar-chart',
  template: `
    <svg [attr.viewBox]="'0 0 ' + width + ' ' + height" role="img" [attr.aria-label]="ariaLabel()">
      <!-- Lignes de repère horizontales -->
      @for (tick of ticks(); track tick.value) {
        <line class="grid" x1="32" [attr.x2]="width" [attr.y1]="tick.y" [attr.y2]="tick.y" />
        <text class="tick" x="26" [attr.y]="tick.y + 4" text-anchor="end">{{ tick.value }}</text>
      }

      @for (bar of bars(); track bar.label) {
        <g class="bar" (click)="barClick.emit(bar)">
          <rect
            [attr.x]="bar.x"
            [attr.y]="bar.y"
            [attr.width]="barWidth()"
            [attr.height]="bar.height"
            rx="6"
          >
            <!-- <title> : infobulle native du navigateur au survol -->
            <title>{{ bar.label }} : {{ bar.value }}</title>
          </rect>
          <text class="value" [attr.x]="bar.x + barWidth() / 2" [attr.y]="bar.y - 6">
            {{ bar.value }}
          </text>
          <text class="label" [attr.x]="bar.x + barWidth() / 2" [attr.y]="height - 6">
            {{ bar.label }}
          </text>
        </g>
      }
    </svg>
  `,
  styles: `
    svg {
      width: 100%;
      height: auto;
      display: block;
    }
    .grid {
      stroke: var(--mat-sys-outline-variant);
      stroke-dasharray: 3 4;
    }
    .tick,
    .label,
    .value {
      font-size: 11px;
      fill: var(--mat-sys-on-surface-variant);
    }
    .label,
    .value {
      text-anchor: middle;
    }
    .value {
      font-weight: 600;
      fill: var(--mat-sys-on-surface);
    }
    rect {
      fill: var(--app-chart-1);
      transition:
        fill 0.2s,
        opacity 0.2s;
    }
    .bar {
      cursor: pointer;
    }
    .bar:hover rect {
      fill: var(--app-chart-2);
    }
  `,
})
export class BarChart {
  readonly data = input.required<ChartDatum[]>();
  readonly ariaLabel = input('Histogramme');
  readonly barClick = output<ChartDatum>();

  // Dimensions du « monde » SVG. Le viewBox fait ensuite s'adapter le dessin à la largeur réelle.
  protected readonly width = 520;
  protected readonly height = 240;
  private readonly top = 24;
  private readonly bottom = 24; // place pour les libellés
  private readonly left = 40; // place pour les graduations

  private readonly max = computed(() => Math.max(1, ...this.data().map((d) => d.value)));

  protected readonly barWidth = computed(() => {
    const slot = (this.width - this.left) / Math.max(1, this.data().length);
    return Math.min(56, slot * 0.6);
  });

  protected readonly bars = computed<Bar[]>(() => {
    const plotHeight = this.height - this.top - this.bottom;
    const slot = (this.width - this.left) / Math.max(1, this.data().length);
    return this.data().map((d, i) => {
      const h = (d.value / this.max()) * plotHeight;
      return {
        ...d,
        x: this.left + i * slot + (slot - this.barWidth()) / 2,
        y: this.top + plotHeight - h,
        height: h,
      };
    });
  });

  protected readonly ticks = computed(() => {
    const plotHeight = this.height - this.top - this.bottom;
    const max = this.max();
    return [0, 0.5, 1].map((ratio) => ({
      value: Math.round(max * ratio),
      y: this.top + plotHeight - ratio * plotHeight,
    }));
  });
}
