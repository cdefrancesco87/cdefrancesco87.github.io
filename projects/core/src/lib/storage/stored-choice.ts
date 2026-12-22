/**
 * Reads a persisted user choice, accepting only one of the allowed values.
 * Storage can be unavailable (privacy modes) or hold stale values: both fall
 * back to `fallback`.
 */
export function readStoredChoice<T extends string>(
  key: string,
  allowed: readonly T[],
  fallback: T,
): T {
  try {
    const stored = localStorage.getItem(key);
    return allowed.find((value) => value === stored) ?? fallback;
  } catch {
    return fallback;
  }
}

/** Persists a user choice; a storage failure only loses persistence. */
export function storeChoice(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Storage unavailable: the choice still applies for this visit.
  }
}
