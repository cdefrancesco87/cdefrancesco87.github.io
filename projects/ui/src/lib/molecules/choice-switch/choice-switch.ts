import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SelectButton, type SelectButtonChangeEvent } from 'primeng/selectbutton';

/** One option of a {@link ChoiceSwitch}. */
export interface ChoiceOption<T extends string> {
  readonly value: T;
  readonly label: string;
}

let nextId = 0;

/**
 * A labelled group of mutually exclusive toggle buttons (theme, language...).
 * Wraps PrimeNG SelectButton to add what it lacks for this use: a visible-to-
 * assistive-tech group label, and a choice that can never be emptied.
 */
@Component({
  selector: 'ui-choice-switch',
  imports: [FormsModule, SelectButton],
  template: `
    <span class="sr-only" [id]="labelId">{{ label() }}</span>
    <p-selectbutton
      size="small"
      optionLabel="label"
      optionValue="value"
      [allowEmpty]="false"
      [options]="mutableOptions()"
      [ngModel]="value()"
      [ariaLabelledBy]="labelId"
      (onChange)="choose($event)"
    />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChoiceSwitch<T extends string> {
  /** Accessible name of the group, read by screen readers. */
  readonly label = input.required<string>();
  /** The options, in display order. */
  readonly options = input.required<readonly ChoiceOption<T>[]>();
  /** The selected value; two-way bindable. */
  readonly value = model.required<T>();

  // PrimeNG types options as a mutable array; it never changes them.
  protected readonly mutableOptions = computed(() => [...this.options()]);

  protected readonly labelId = `ui-choice-switch-${String(nextId++)}`;

  protected choose(event: SelectButtonChangeEvent): void {
    this.value.set(event.value as T);
  }
}
