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
      class="frame relative mx-auto flex min-h-dvh max-w-5xl flex-col px-5 sm:px-8 christmas:my-10 christmas:min-h-[calc(100dvh-5rem)] christmas:w-[calc(100%-4rem)] christmas:bg-surface christmas:shadow-raised"
    >
      <svg
        data-decoration="snow-cap"
        aria-hidden="true"
        class="pointer-events-none absolute -top-5 -right-5 -left-5 z-10 hidden h-9 w-[calc(100%+2.5rem)] christmas:block"
        viewBox="0 0 1000 40"
        preserveAspectRatio="none"
      >
        <path
          d="M0 0 H1000 V8 Q981 22 962 8 Q936 28 910 8 Q895 18 880 8 Q857 26 834 8 Q804 32 774 8 Q757 20 740 8 Q721 22 702 8 Q676 28 650 8 Q635 18 620 8 Q597 26 574 8 Q544 32 514 8 Q497 20 480 8 Q461 22 442 8 Q416 28 390 8 Q375 18 360 8 Q337 26 314 8 Q284 32 254 8 Q237 20 220 8 Q201 22 182 8 Q156 28 130 8 Q115 18 100 8 Q77 26 54 8 Q27 32 0 8 Z"
          fill="#ffffff"
        />
      </svg>
      <svg
        data-decoration="candy-cane"
        aria-hidden="true"
        class="pointer-events-none absolute -top-9 -left-7 z-20 hidden h-14 w-8 christmas:block"
        viewBox="0 0 32 56"
      >
        <path
          d="M22 52 V18 a8 8 0 0 0 -16 0"
          fill="none"
          stroke="#ffffff"
          stroke-width="7"
          stroke-linecap="round"
        />
        <path
          d="M22 52 V18 a8 8 0 0 0 -16 0"
          fill="none"
          stroke="#c8102e"
          stroke-width="7"
          stroke-dasharray="4 5"
        />
      </svg>
      <svg
        data-decoration="candy-cane"
        aria-hidden="true"
        class="pointer-events-none absolute -top-9 -right-7 z-20 hidden h-14 w-8 christmas:block"
        viewBox="0 0 32 56"
      >
        <path
          d="M10 52 V18 a8 8 0 0 1 16 0"
          fill="none"
          stroke="#ffffff"
          stroke-width="7"
          stroke-linecap="round"
        />
        <path
          d="M10 52 V18 a8 8 0 0 1 16 0"
          fill="none"
          stroke="#c8102e"
          stroke-width="7"
          stroke-dasharray="4 5"
        />
      </svg>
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

  private readonly main = viewChild.required<ElementRef<HTMLElement>>('main');

  // With <base href="/">, a plain "#main-content" link resolves to
  // "/#main-content" and navigates to the home page; move focus instead.
  protected skipToContent(event: Event): void {
    event.preventDefault();
    this.main().nativeElement.focus();
  }
}
