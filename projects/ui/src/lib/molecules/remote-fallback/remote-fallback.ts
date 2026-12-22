import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { Button } from 'primeng/button';

/**
 * Shown in place of a section whose code could not be loaded (for example a
 * micro frontend that is down). Explains the problem and offers a retry; the
 * rest of the site keeps working around it.
 */
@Component({
  selector: 'ui-remote-fallback',
  imports: [Button],
  template: `
    <section class="mx-auto flex max-w-xl flex-col items-start gap-4 py-16">
      <h1 class="text-2xl font-semibold tracking-tight">{{ title() }}</h1>
      <p class="text-text-muted">{{ message() }}</p>
      <p-button [label]="retryLabel()" (onClick)="retry.emit()" />
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RemoteFallback {
  /** Short heading of the notice. */
  readonly title = input.required<string>();
  /** What happened and what the visitor can do. */
  readonly message = input.required<string>();
  /** Text of the retry button. */
  readonly retryLabel = input.required<string>();
  /** Emitted when the visitor asks to load the section again. */
  readonly retry = output();
}
