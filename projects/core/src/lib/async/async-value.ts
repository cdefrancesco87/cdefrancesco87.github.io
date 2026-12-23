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
 * Given `settled` (e.g. from a route resolver), it starts from that outcome
 * and does not load until `reload()`.
 */
export function asyncValue<T>(load: () => Promise<T>, settled?: Settled<T>): AsyncValue<T> {
  const state = signal<{ status: AsyncStatus; value?: T; error?: unknown }>(
    settled ?? { status: 'loading' },
  );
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
  if (!settled) reload();
  return {
    status: computed(() => state().status),
    value: computed(() => state().value),
    error: computed(() => state().error),
    reload,
  };
}

/** The outcome of a finished load. */
export type Settled<T> =
  | { readonly status: 'ready'; readonly value: T }
  | { readonly status: 'error'; readonly error: unknown };

/** Waits for `promise` and gives its outcome; never rejects. */
export function settle<T>(promise: Promise<T>): Promise<Settled<T>> {
  return promise.then(
    (value): Settled<T> => ({ status: 'ready', value }),
    (error: unknown): Settled<T> => ({ status: 'error', error }),
  );
}
