import {
  DestroyRef,
  DOCUMENT,
  Injectable,
  InjectionToken,
  PLATFORM_ID,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { readStoredChoice, storeChoice } from '../storage/stored-choice';

/** The colour theme applied to the page. */
export type Theme = 'light' | 'dark';

/** What the visitor chose: a fixed theme, or follow the operating system. */
export type ThemePreference = Theme | 'system';

/** All preferences, in the order the theme switch offers them. */
export const THEME_PREFERENCES: readonly ThemePreference[] = ['system', 'light', 'dark'];

/**
 * localStorage key of the preference. The inline script in the site's
 * index.html reads the same key to apply the theme before first paint.
 */
export const THEME_STORAGE_KEY = 'portfolio.theme';

const DARK_QUERY = '(prefers-color-scheme: dark)';

/**
 * A theme the whole site uses whatever the visitor saved or the system
 * prefers; null (the default) lets the preference decide. The head script
 * (apply-saved-preferences.js) holds the same value for the first paint.
 */
export const FIXED_THEME = new InjectionToken<Theme | null>('FIXED_THEME', {
  factory: () => null,
});

/**
 * Owns the theme for the whole site (every section shares this singleton).
 * Applies it as `data-theme` on `<html>`, which switches tokens, PrimeNG and
 * Tailwind together, and persists the visitor's choice.
 */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly root = inject(DOCUMENT).documentElement;
  private readonly systemPrefersDark = signal(false);
  private readonly fixedTheme = inject(FIXED_THEME);

  /** The visitor's choice; `system` until they pick one. */
  readonly preference = signal<ThemePreference>(
    readStoredChoice(THEME_STORAGE_KEY, THEME_PREFERENCES, 'system'),
  );

  /** The theme actually applied, with `system` resolved. */
  readonly theme = computed<Theme>(() => {
    if (this.fixedTheme) return this.fixedTheme;
    const preference = this.preference();
    if (preference !== 'system') return preference;
    return this.systemPrefersDark() ? 'dark' : 'light';
  });

  constructor() {
    // Prerendering runs in Node, without matchMedia: the page is built with
    // the light theme and the inline head script applies the real one.
    if (isPlatformBrowser(inject(PLATFORM_ID))) this.followSystemTheme();
    effect(() => {
      this.root.setAttribute('data-theme', this.theme());
    });
  }

  /** Applies and persists a preference. */
  choose(preference: ThemePreference): void {
    this.preference.set(preference);
    storeChoice(THEME_STORAGE_KEY, preference);
  }

  private followSystemTheme(): void {
    const query = window.matchMedia(DARK_QUERY);
    this.systemPrefersDark.set(query.matches);
    const onChange = (event: { matches: boolean }): void => {
      this.systemPrefersDark.set(event.matches);
    };
    query.addEventListener('change', onChange);
    inject(DestroyRef).onDestroy(() => {
      query.removeEventListener('change', onChange);
    });
  }
}
