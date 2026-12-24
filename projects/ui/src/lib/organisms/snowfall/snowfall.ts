import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/** Inline style of one flake. */
type FlakeStyle = Readonly<Record<string, string>>;

/**
 * Falling snow over the whole window, behind the page: decoration only, so
 * hidden from screen readers and never in the way of a click. The flakes come
 * from a fixed seed, so the prerendered HTML and the app draw the same ones.
 * With reduced motion they stay where they are, scattered down the window.
 * The site decides when it shows (it is drawn even while hidden).
 */
@Component({
  selector: 'ui-snowfall',
  host: { 'aria-hidden': 'true' },
  template: `
    @for (flake of flakes(); track $index) {
      <span data-flake class="flake" [style]="flake"></span>
    }
  `,
  styles: `
    :host {
      position: fixed;
      inset: 0;
      overflow: hidden;
      pointer-events: none;
    }
    .flake {
      position: absolute;
      top: -12px;
      border-radius: 50%;
      background: #ffffff;
      animation-name: fall;
      animation-timing-function: linear;
      animation-iteration-count: infinite;
    }
    @keyframes fall {
      50% {
        transform: translate3d(14px, 52vh, 0);
      }
      to {
        transform: translate3d(-6px, 105vh, 0);
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .flake {
        animation: none;
        transform: translate3d(0, var(--rest), 0);
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Snowfall {
  /** How many flakes fall at once. */
  readonly count = input(48);

  protected readonly flakes = computed(() => snowflakes(this.count()));
}

/** `count` flakes from a fixed seed: the same ones on every call. */
function snowflakes(count: number): FlakeStyle[] {
  let seed = 7;
  const random = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  return Array.from({ length: count }, () => {
    const size = 3 + Math.round(random() * 4);
    const duration = 9 + random() * 10;
    return {
      left: `${(random() * 100).toFixed(2)}%`,
      width: `${String(size)}px`,
      height: `${String(size)}px`,
      opacity: (0.5 + random() * 0.5).toFixed(2),
      'animation-duration': `${duration.toFixed(1)}s`,
      'animation-delay': `-${(random() * duration).toFixed(1)}s`,
      '--rest': `${(2 + random() * 96).toFixed(1)}vh`,
    };
  });
}
