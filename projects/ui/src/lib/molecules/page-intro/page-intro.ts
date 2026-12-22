import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** The top of a page: its level-1 heading and a lead paragraph. */
@Component({
  selector: 'ui-page-intro',
  template: `
    <header class="flex flex-col gap-4">
      <h1 class="text-3xl font-semibold tracking-tight sm:text-4xl">{{ title() }}</h1>
      <p class="max-w-prose text-lg text-text-muted">{{ lead() }}</p>
    </header>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PageIntro {
  readonly title = input.required<string>();
  readonly lead = input.required<string>();
}
