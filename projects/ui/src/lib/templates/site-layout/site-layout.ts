import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Page frame of the site: skip link, header, main content and footer, in a
 * narrow, readable column. Content is projected: put `siteHeader` and
 * `siteFooter` on the elements for those areas; everything else goes in main.
 */
@Component({
  selector: 'ui-site-layout',
  template: `
    <a
      href="#main-content"
      class="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-surface focus:px-4 focus:py-2 focus:shadow-raised"
    >
      {{ skipLinkLabel() }}
    </a>
    <div class="mx-auto flex min-h-dvh max-w-3xl flex-col px-5 sm:px-8">
      <header class="border-b border-border py-5">
        <ng-content select="[siteHeader]" />
      </header>
      <main id="main-content" tabindex="-1" class="flex-1 py-10 outline-none sm:py-16">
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
}
