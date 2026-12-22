import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** A labelled list of short tags, e.g. the technologies of a role. */
@Component({
  selector: 'ui-tag-list',
  template: `
    <ul class="flex flex-wrap gap-2" [attr.aria-label]="label()">
      @for (tag of tags(); track tag) {
        <li
          class="rounded-sm border border-border bg-surface-raised px-2 py-0.5 font-mono text-xs text-text-muted"
        >
          {{ tag }}
        </li>
      }
    </ul>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TagList {
  /** Accessible name of the list. */
  readonly label = input.required<string>();
  /** The tags, in display order. */
  readonly tags = input.required<readonly string[]>();
}
