import { DOCUMENT, Injectable, computed, effect, inject, signal, type Signal } from '@angular/core';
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
 * Owns the language for the whole site (shell and remotes share this
 * singleton): switches at runtime without a reload, keeps `<html lang>` in
 * step for assistive technology, and persists the choice.
 */
@Injectable({ providedIn: 'root' })
export class LanguageService {
  private readonly root = inject(DOCUMENT).documentElement;

  /** The current language. */
  readonly language = signal<Language>(
    readStoredChoice(LANGUAGE_STORAGE_KEY, LANGUAGES, DEFAULT_LANGUAGE),
  );

  constructor() {
    effect(() => {
      this.root.lang = this.language();
    });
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
