import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Section title in the site's "index" style: a small number, then the heading. */
@Component({
  selector: 'ui-section-heading',
  template: `
    <h2
      [id]="headingId()"
      class="flex items-baseline gap-4 border-b border-border pb-3 text-xl font-semibold tracking-tight"
    >
      <span class="font-mono text-sm font-normal text-text-muted">{{ number() }}</span>
      <ng-content />
    </h2>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SectionHeading {
  /** Position in the page, e.g. "01". */
  readonly number = input.required<string>();
  /** Id of the heading, to link to the section or label it with aria-labelledby. */
  readonly headingId = input.required<string>();
}
