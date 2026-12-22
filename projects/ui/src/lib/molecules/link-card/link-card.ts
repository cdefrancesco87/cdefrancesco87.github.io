import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TagList } from '../tag-list/tag-list';

/**
 * A card that leads to another page of the site: linked title, optional meta
 * line (e.g. a period), summary and tags. The whole card is clickable, but only
 * the title is the link, so screen readers hear one clear link name.
 */
@Component({
  selector: 'ui-link-card',
  imports: [RouterLink, TagList],
  template: `
    <article
      class="relative flex h-full flex-col gap-3 rounded-md border border-border bg-surface p-5 transition-colors focus-within:border-accent hover:border-border-strong"
    >
      <h3 class="text-lg font-medium">
        <a [routerLink]="link()" class="after:absolute after:inset-0 hover:text-accent">
          {{ title() }}
        </a>
      </h3>
      @if (meta()) {
        <p class="font-mono text-xs text-text-muted">{{ meta() }}</p>
      }
      <p class="text-text-muted">{{ summary() }}</p>
      @if (tags().length > 0) {
        <div class="mt-auto pt-2"><ui-tag-list [label]="tagsLabel()" [tags]="tags()" /></div>
      }
    </article>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LinkCard {
  readonly title = input.required<string>();
  /** Router link of the page the card leads to. */
  readonly link = input.required<string>();
  /** Optional small line under the title, e.g. a period. */
  readonly meta = input<string>();
  readonly summary = input.required<string>();
  /** Accessible name of the tag list. */
  readonly tagsLabel = input.required<string>();
  readonly tags = input.required<readonly string[]>();
}
