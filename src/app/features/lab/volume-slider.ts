import { Component, model } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

/**
 * DÉMO 3 : liaison **bidirectionnelle** avec `model()`.
 *
 * `model()` = un input + un output `volumeChange` combinés. Le parent écrit :
 *   <app-volume-slider [(volume)]="niveau" />     (syntaxe « banane dans une boîte »)
 * Quand l'enfant fait `this.volume.set(...)`, la valeur du parent est mise à jour aussi.
 */
@Component({
  selector: 'app-volume-slider',
  imports: [MatButtonModule, MatIconModule],
  template: `
    <div class="slider">
      <button mat-icon-button (click)="change(-10)" aria-label="Moins fort">
        <mat-icon>volume_down</mat-icon>
      </button>
      <div class="bar"><div class="fill" [style.width.%]="volume()"></div></div>
      <button mat-icon-button (click)="change(10)" aria-label="Plus fort">
        <mat-icon>volume_up</mat-icon>
      </button>
    </div>
  `,
  styles: `
    .slider {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    .bar {
      flex: 1;
      height: 10px;
      border-radius: 999px;
      background: var(--mat-sys-surface-container-highest);
      overflow: hidden;
    }
    .fill {
      height: 100%;
      background: var(--mat-sys-primary);
      transition: width 0.2s;
    }
  `,
})
export class VolumeSlider {
  readonly volume = model(50);

  protected change(delta: number): void {
    this.volume.update((v) => Math.min(100, Math.max(0, v + delta)));
  }
}
