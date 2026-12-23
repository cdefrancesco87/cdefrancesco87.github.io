import {
  DOCUMENT,
  Injectable,
  PLATFORM_ID,
  afterNextRender,
  computed,
  effect,
  inject,
  signal,
  type Signal,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { readStoredChoice, storeChoice } from '../storage/stored-choice';

/** Languages the site is written in. */
export type Language = 'it' | 'en';

/** All languages, in the order the language switch offers them. */
export const LANGUAGES: readonly Language[] = ['it', 'en'];

/** Language for first-time visitors. */
export const DEFAULT_LANGUAGE: Language = 'it';

/** localStorage key of the visitor's language. */
export const LANGUAGE_STORAGE_KEY = 'portfolio.language';

/** A text written in every supported language. */
export type Translation = Readonly<Record<Language, string>>;

/**
 * Owns the language for the whole site (every section shares this
 * singleton): switches at runtime without a reload, keeps `<html lang>` in
 * step for assistive technology, and persists the choice.
 */
@Injectable({ providedIn: 'root' })
export class LanguageService {
  private readonly root = inject(DOCUMENT).documentElement;

  /**
   * The current language. It starts as the default, the language of the
   * prerendered pages, so the first render (and hydration) finds the same
   * text; the visitor's saved language is applied right after it.
   */
  readonly language = signal<Language>(DEFAULT_LANGUAGE);

  constructor() {
    const browser = isPlatformBrowser(inject(PLATFORM_ID));
    // In the browser <html lang> already holds the saved language (set by the
    // head script): it is left alone until the app shows that language too.
    const showsSavedLanguage = signal(!browser);
    effect(() => {
      const language = this.language();
      if (showsSavedLanguage()) this.root.lang = language;
    });
    // Prerendered pages always use the default language.
    if (browser) {
      afterNextRender(() => {
        this.applySavedLanguage();
        showsSavedLanguage.set(true);
      });
    }
  }

  /** Switches to the visitor's saved language, if any; does not persist again. */
  private applySavedLanguage(): void {
    this.language.set(readStoredChoice(LANGUAGE_STORAGE_KEY, LANGUAGES, DEFAULT_LANGUAGE));
  }

  /** Switches and persists the language. */
  choose(language: Language): void {
    this.language.set(language);
    storeChoice(LANGUAGE_STORAGE_KEY, language);
  }

  /** A signal with the text of `translation` in the current language. */
  translate(translation: Translation): Signal<string> {
    return computed(() => translation[this.language()]);
  }
}
