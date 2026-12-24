import {
  ChangeDetectionStrategy,
  Component,
  input,
  viewChild,
  type ElementRef,
} from '@angular/core';

/**
 * Page frame of the site: skip link, header, main content and footer, in a
 * column up to 1024 px wide (long text keeps its own reading width). Content
 * is projected: put `siteHeader` and `siteFooter` on the elements for those
 * areas; everything else goes in main.
 */
@Component({
  selector: 'ui-site-layout',
  template: `
    <a
      href="#main-content"
      (click)="skipToContent($event)"
      class="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-surface focus:px-4 focus:py-2 focus:shadow-raised"
    >
      {{ skipLinkLabel() }}
    </a>
    <div class="mx-auto flex min-h-dvh max-w-5xl flex-col px-5 sm:px-8">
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
