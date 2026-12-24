import {
  ChangeDetectionStrategy,
  Component,
  input,
  viewChild,
  type ElementRef,
} from '@angular/core';
import { Snowfall } from '../../organisms/snowfall/snowfall';

/**
 * Page frame of the site: skip link, header, main content and footer, in a
 * column up to 1024 px wide (long text keeps its own reading width). Content
 * is projected: put `siteHeader` and `siteFooter` on the elements for those
 * areas; everything else goes in main.
 *
 * In the christmas season (data-season="christmas" on <html>) snow falls
 * behind the column, framed by candy-cane stripes with snow on top. The
 * decorations are always in the HTML and only that attribute shows them, so
 * they never shift the page.
 */
@Component({
  selector: 'ui-site-layout',
  imports: [Snowfall],
  template: `
    <a
      href="#main-content"
      (click)="skipToContent($event)"
      class="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-surface focus:px-4 focus:py-2 focus:shadow-raised"
    >
      {{ skipLinkLabel() }}
    </a>
    <ui-snowfall class="hidden christmas:block" />
    <div
      class="frame relative mx-auto flex min-h-dvh max-w-5xl flex-col px-5 sm:px-8 christmas:mt-16 christmas:mb-10 christmas:min-h-[calc(100dvh-6.5rem)] christmas:w-[calc(100%-4rem)] christmas:bg-surface christmas:shadow-raised"
    >
      <svg
        data-decoration="snow-cap"
        aria-hidden="true"
        class="pointer-events-none absolute -top-6 -right-5 -left-5 z-10 hidden h-12 w-[calc(100%+2.5rem)] drop-shadow-[0_2px_2px_rgb(0_0_0/0.35)] christmas:block"
        viewBox="0 0 1000 48"
        preserveAspectRatio="none"
      >
        <path
          d="M0 0 H1000 V16 Q981 30 962 16 Q936 38 910 16 Q895 26 880 16 Q857 36 834 16 Q804 42 774 16 Q757 28 740 16 Q721 30 702 16 Q676 38 650 16 Q635 26 620 16 Q597 36 574 16 Q544 42 514 16 Q497 28 480 16 Q461 30 442 16 Q416 38 390 16 Q375 26 360 16 Q337 36 314 16 Q284 42 254 16 Q237 28 220 16 Q201 30 182 16 Q156 38 130 16 Q115 26 100 16 Q77 36 54 16 Q27 42 0 16 Z"
          fill="#ffffff"
        />
      </svg>
      <!--
        Candy canes on the two front posts: each shaft rises from under the snow
        right above the side stripe of the frame (same 12 px width and stripes),
        with the hook curling outwards. A heap of snow at the foot hides where
        shaft and stripe meet, so their bands never need to line up. The right
        cane is the left one mirrored; its pattern turns the other way to undo
        the flip, so both slant like the frame. Paints fall back to solid red.
      -->
      @for (side of caneSides; track side) {
        <svg
          data-decoration="candy-cane"
          aria-hidden="true"
          class="pointer-events-none absolute -top-[58px] hidden h-16 w-[34px] overflow-visible drop-shadow-[0_2px_2px_rgb(0_0_0/0.35)] christmas:block"
          [style.left.px]="side === 'left' ? -34 : null"
          [style.right.px]="side === 'right' ? -34 : null"
          [style.transform]="side === 'right' ? 'scaleX(-1)' : null"
          viewBox="0 0 34 64"
        >
          <defs>
            <pattern
              [attr.id]="'cane-stripes-' + side"
              width="24"
              height="24"
              patternUnits="userSpaceOnUse"
              [attr.patternTransform]="side === 'right' ? 'rotate(-45)' : 'rotate(45)'"
            >
              <rect width="24" height="24" fill="#ffffff" />
              <rect width="12" height="24" fill="#c8102e" />
            </pattern>
          </defs>
          <path
            d="M28 17 A11 11 0 0 0 6 17 V26"
            fill="none"
            [attr.stroke]="'url(#cane-stripes-' + side + ') #c8102e'"
            stroke-width="12"
          />
          <circle cx="6" cy="26" r="6" [attr.fill]="'url(#cane-stripes-' + side + ') #c8102e'" />
          <rect
            data-cane-shaft
            x="22"
            y="17"
            width="12"
            height="41"
            [attr.fill]="'url(#cane-stripes-' + side + ') #c8102e'"
          />
          <ellipse data-cane-cuff cx="28" cy="53" rx="9" ry="8" fill="#ffffff" />
        </svg>
      }
      <header class="border-b border-border py-5">
        <ng-content select="[siteHeader]" />
      </header>
      <main #main id="main-content" tabindex="-1" class="flex-1 py-10 outline-none sm:py-16">
        <ng-content />
      </main>
      <footer class="border-t border-border py-6 text-sm text-text-muted">
        <ng-content select="[siteFooter]" />
      </footer>
    </div>
  `,
  styles: `
    /* Candy-cane stripes around the column, in the christmas season only. */
    :host-context([data-season='christmas']) .frame {
      border: 12px solid transparent;
      border-image: repeating-linear-gradient(-45deg, #c8102e 0 12px, #ffffff 12px 24px) 12;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SiteLayout {
  /** Text of the "skip to content" link, first stop for keyboard users. */
  readonly skipLinkLabel = input.required<string>();

  protected readonly caneSides = ['left', 'right'] as const;

  private readonly main = viewChild.required<ElementRef<HTMLElement>>('main');

  // With <base href="/">, a plain "#main-content" link resolves to
  // "/#main-content" and navigates to the home page; move focus instead.
  protected skipToContent(event: Event): void {
    event.preventDefault();
    this.main().nativeElement.focus();
  }
}
