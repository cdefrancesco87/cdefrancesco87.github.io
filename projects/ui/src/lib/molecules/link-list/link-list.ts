import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** One link of a {@link LinkList}. */
export interface ListLink {
  readonly label: string;
  readonly href: string;
  /** Opens in a new tab (other sites). */
  readonly external?: boolean;
}

/**
 * A labelled list of links, e.g. contacts and profiles. External links open in
 * a new tab with rel="noopener noreferrer" and announce it to screen readers.
 */
@Component({
  selector: 'ui-link-list',
  template: `
    <ul class="flex flex-wrap gap-x-6 gap-y-2" [attr.aria-label]="label()">
      @for (link of links(); track link.href) {
        <li>
          @if (link.external) {
            <a
              [href]="link.href"
              target="_blank"
              rel="noopener noreferrer"
              class="text-accent underline underline-offset-4 hover:text-accent-hover"
            >
              {{ link.label }}<span class="sr-only"> ({{ newTabLabel() }})</span>
            </a>
          } @else {
            <a
              [href]="link.href"
              class="text-accent underline underline-offset-4 hover:text-accent-hover"
            >
              {{ link.label }}
            </a>
          }
        </li>
      }
    </ul>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LinkList {
  /** Accessible name of the list. */
  readonly label = input.required<string>();
  /** The links, in display order. */
  readonly links = input.required<readonly ListLink[]>();
  /** Screen-reader note for external links, e.g. "opens in a new tab". */
  readonly newTabLabel = input('opens in a new tab');
}
