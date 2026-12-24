import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';

let nextId = 0;

/**
 * The site navigation that folds behind a menu button on small screens
 * (below the sm breakpoint) and shows inline from sm up. Project the <nav>
 * into it. The open panel closes when one of its links is chosen, on Escape
 * (focus goes back to the button) and on a click anywhere else. The host
 * takes no box (display: contents), so button and panel are laid out by the
 * parent flex row: the panel moves to a line of its own while open.
 */
@Component({
  selector: 'ui-collapsible-nav',
  host: {
    class: 'contents',
    '(document:keydown.escape)': 'closeFromKeyboard()',
    '(document:click)': 'closeIfOutside($event)',
    // Clicks on the projected links bubble through the host.
    '(click)': 'closeIfLink($event)',
  },
  template: `
    <button
      #toggle
      type="button"
      class="inline-flex min-h-11 items-center gap-2 rounded-md border border-border bg-surface-raised px-3 font-medium hover:border-border-strong sm:hidden"
      [attr.aria-expanded]="open()"
      [attr.aria-controls]="panelId"
      (click)="open.set(!open())"
    >
      <svg
        aria-hidden="true"
        class="size-5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
      >
        @if (open()) {
          <path d="M6 6l12 12M18 6L6 18" />
        } @else {
          <path d="M4 7h16M4 12h16M4 17h16" />
        }
      </svg>
      {{ open() ? closeLabel() : openLabel() }}
    </button>
    <div
      data-panel
      class="order-last basis-full sm:order-none sm:block sm:basis-auto"
      [id]="panelId"
      [class.hidden]="!open()"
      [class.open]="open()"
    >
      <ng-content />
    </div>
  `,
  styles: `
    @media (width < 40rem) {
      .open {
        animation: ui-nav-in var(--motion-duration-base) var(--motion-easing);
      }
    }
    @keyframes ui-nav-in {
      from {
        opacity: 0;
        transform: translateY(-4px);
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CollapsibleNav {
  /** Text of the button while the menu is closed ("Menu"). */
  readonly openLabel = input.required<string>();
  /** Text of the button while the menu is open ("Chiudi"). */
  readonly closeLabel = input.required<string>();

  protected readonly open = signal(false);
  protected readonly panelId = `ui-collapsible-nav-${String(nextId++)}`;

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly toggle = viewChild.required<ElementRef<HTMLButtonElement>>('toggle');

  protected closeIfLink(event: Event): void {
    if (event.target instanceof Element && event.target.closest('a')) this.open.set(false);
  }

  protected closeFromKeyboard(): void {
    if (!this.open()) return;
    this.open.set(false);
    this.toggle().nativeElement.focus();
  }

  protected closeIfOutside(event: Event): void {
    if (!this.open()) return;
    if (event.target instanceof Node && this.host.nativeElement.contains(event.target)) return;
    this.open.set(false);
  }
}
