import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

/** A language the flag can switch to. */
export type FlagLanguage = 'it' | 'en';

/**
 * A button showing the flag of the language it switches to (the one not in
 * use), with its label as a tooltip. The label, written in that language, is
 * also its accessible name; the flag is decoration. English uses the flag of
 * the United Kingdom.
 */
@Component({
  selector: 'ui-language-flag',
  template: `
    <button
      type="button"
      class="group relative flex size-11 items-center justify-center rounded-md border border-border bg-surface-raised hover:border-border-strong"
      [attr.aria-label]="label()"
      [attr.lang]="target()"
      (click)="pressed.emit()"
    >
      @if (target() === 'en') {
        <svg aria-hidden="true" data-flag="gb" class="h-3.5 w-7 rounded-[2px]" viewBox="0 0 60 30">
          <clipPath id="ui-language-flag-gb">
            <path d="M30,15 h30 v15 z v15 h-30 z h-30 v-15 z v-15 h30 z" />
          </clipPath>
          <rect width="60" height="30" fill="#012169" />
          <path d="M0,0 L60,30 M60,0 L0,30" stroke="#ffffff" stroke-width="6" />
          <path
            d="M0,0 L60,30 M60,0 L0,30"
            clip-path="url(#ui-language-flag-gb)"
            stroke="#c8102e"
            stroke-width="4"
          />
          <path d="M30,0 v30 M0,15 h60" stroke="#ffffff" stroke-width="10" />
          <path d="M30,0 v30 M0,15 h60" stroke="#c8102e" stroke-width="6" />
        </svg>
      } @else {
        <svg aria-hidden="true" data-flag="it" class="h-4 w-6 rounded-[2px]" viewBox="0 0 3 2">
          <rect width="1" height="2" fill="#009246" />
          <rect x="1" width="1" height="2" fill="#ffffff" />
          <rect x="2" width="1" height="2" fill="#ce2b37" />
        </svg>
      }
      <span
        data-tooltip
        aria-hidden="true"
        class="pointer-events-none absolute right-0 top-full z-10 mt-2 whitespace-nowrap rounded-md bg-text px-2 py-1 text-xs text-background opacity-0 transition-opacity duration-(--motion-duration-fast) group-hover:opacity-100 group-focus-visible:opacity-100"
      >
        {{ label() }}
      </span>
    </button>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LanguageFlag {
  /** The language the button switches to; its flag is shown. */
  readonly target = input.required<FlagLanguage>();
  /** Accessible name and tooltip, written in the target language ("Read in English"). */
  readonly label = input.required<string>();
  /** Emits when the visitor presses the button. */
  readonly pressed = output();
}
