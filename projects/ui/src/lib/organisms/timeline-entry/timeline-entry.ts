import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TagList } from '../../molecules/tag-list/tag-list';

/** One role in a career timeline: who, where, when, what was achieved, with what. */
@Component({
  selector: 'ui-timeline-entry',
  imports: [TagList],
  template: `
    <article class="flex flex-col gap-3 border-b border-border py-6">
      <header class="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
        <h3 class="text-lg font-medium">
          {{ title() }} <span class="text-text-muted">· {{ organisation() }}</span>
        </h3>
        <p class="font-mono text-xs text-text-muted">{{ period() }}</p>
      </header>
      @if (summary()) {
        <p class="text-text-muted">{{ summary() }}</p>
      }
      <ul class="flex list-disc flex-col gap-1.5 pl-5 leading-relaxed marker:text-border-strong">
        @for (highlight of highlights(); track highlight) {
          <li>{{ highlight }}</li>
        }
      </ul>
      <ui-tag-list [label]="tagsLabel()" [tags]="tags()" />
    </article>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TimelineEntry {
  /** Role, e.g. "Frontend Developer". */
  readonly title = input.required<string>();
  /** Employer or client. */
  readonly organisation = input.required<string>();
  /** Human-readable period, e.g. "Nov 2022 – May 2023". */
  readonly period = input.required<string>();
  /** Optional one-line context. */
  readonly summary = input<string>();
  /** Achievements, in display order. */
  readonly highlights = input.required<readonly string[]>();
  /** Accessible name of the technology list. */
  readonly tagsLabel = input.required<string>();
  /** Technologies used. */
  readonly tags = input.required<readonly string[]>();
}
