import { computed, signal, type Signal } from '@angular/core';

export type AsyncStatus = 'loading' | 'ready' | 'error';

/** A value loaded asynchronously, as signals. */
export interface AsyncValue<T> {
  readonly status: Signal<AsyncStatus>;
  readonly value: Signal<T | undefined>;
  readonly error: Signal<unknown>;
  /** Loads again, e.g. from a "try again" button. */
  reload(): void;
}

/**
 * Loads `load()` into signals. Plays the role of Angular's resource(), which
 * is still experimental in Angular 21 and so not allowed here (ADR 0006).
 * Only the latest load counts: an older one finishing late is ignored.
 */
export function asyncValue<T>(load: () => Promise<T>): AsyncValue<T> {
  const state = signal<{ status: AsyncStatus; value?: T; error?: unknown }>({ status: 'loading' });
  let latest = 0;
  const reload = () => {
    const attempt = ++latest;
    state.update((current) => ({ ...current, status: 'loading' }));
    load().then(
      (value) => {
        if (attempt === latest) state.set({ status: 'ready', value });
      },
      (error: unknown) => {
        if (attempt === latest) state.set({ status: 'error', error });
      },
    );
  };
  reload();
  return {
    status: computed(() => state().status),
    value: computed(() => state().value),
    error: computed(() => state().error),
    reload,
  };
}
