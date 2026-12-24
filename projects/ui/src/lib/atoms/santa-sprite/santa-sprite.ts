import { ChangeDetectionStrategy, Component } from '@angular/core';

/** Pixels of the sprite, on a 15 × 15 grid: x, y, width, height, colour. */
const BODY: readonly (readonly [number, number, number, number, string])[] = [
  [11, 1, 2, 2, '#ffffff'],
  [5, 1, 6, 1, '#c8102e'],
  [4, 2, 7, 1, '#c8102e'],
  [3, 3, 9, 1, '#ffffff'],
  [4, 4, 7, 2, '#f1c27d'],
  [5, 4, 1, 1, '#1b1b1b'],
  [9, 4, 1, 1, '#1b1b1b'],
  [7, 5, 1, 1, '#e58f7e'],
  [3, 6, 9, 2, '#ffffff'],
  [2, 8, 2, 1, '#c8102e'],
  [4, 8, 7, 1, '#ffffff'],
  [11, 8, 2, 1, '#c8102e'],
  [2, 9, 3, 1, '#c8102e'],
  [5, 9, 5, 1, '#ffffff'],
  [10, 9, 3, 1, '#c8102e'],
  [2, 10, 11, 1, '#c8102e'],
  [2, 11, 11, 1, '#1b1b1b'],
  [7, 11, 1, 1, '#e0b23b'],
  [2, 12, 11, 1, '#c8102e'],
  [7, 12, 1, 1, '#ffffff'],
  [3, 13, 3, 2, '#1b1b1b'],
  [9, 13, 3, 2, '#1b1b1b'],
  [1, 9, 1, 2, '#c8102e'],
  [1, 11, 1, 1, '#ffffff'],
];

/**
 * A pixel-art santa waving his right arm: decoration only, hidden from
 * screen readers. With reduced motion the arm stays still.
 */
@Component({
  selector: 'ui-santa-sprite',
  host: { 'aria-hidden': 'true' },
  template: `
    <svg width="64" height="64" viewBox="0 0 15 15" shape-rendering="crispEdges">
      @for (pixel of body; track $index) {
        <rect
          [attr.x]="pixel[0]"
          [attr.y]="pixel[1]"
          [attr.width]="pixel[2]"
          [attr.height]="pixel[3]"
          [attr.fill]="pixel[4]"
        />
      }
      <g data-waving-arm class="arm">
        <rect x="13" y="6" width="1" height="3" fill="#c8102e" />
        <rect x="13" y="5" width="1" height="1" fill="#ffffff" />
      </g>
    </svg>
  `,
  styles: `
    /* No display here: an unlayered rule would beat the site's utility
       classes (hidden christmas:inline-block) that decide when it shows. */
    :host {
      line-height: 0;
    }
    .arm {
      transform-box: view-box;
      transform-origin: 13.5px 9px;
      animation: wave 0.8s ease-in-out infinite alternate;
    }
    @keyframes wave {
      from {
        transform: rotate(-22deg);
      }
      to {
        transform: rotate(16deg);
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .arm {
        animation: none;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SantaSprite {
  protected readonly body = BODY;
}
