import { Injectable, effect, inject, signal, untracked } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { TitleStrategy, type RouterStateSnapshot } from '@angular/router';
import { PERSON } from '@portfolio/content';
import { fullName, LanguageService, readPageTitle, type Translation } from '@portfolio/core';

/** Shown in every page title. */
export const SITE_NAME = fullName(PERSON);

/**
 * Sets the document title from the deepest route's page title (see
 * `withPageTitle` in @portfolio/core), in the current language, and keeps it
 * in step when the language changes.
 */
@Injectable()
export class TranslatedTitleStrategy extends TitleStrategy {
  private readonly title = inject(Title);
  private readonly language = inject(LanguageService).language;
  private readonly pageTitle = signal<Translation | undefined>(undefined);

  constructor() {
    super();
    effect(() => {
      const pageTitle = this.pageTitle();
      const language = this.language();
      untracked(() => {
        this.title.setTitle(pageTitle ? `${pageTitle[language]} · ${SITE_NAME}` : SITE_NAME);
      });
    });
  }

  override updateTitle(snapshot: RouterStateSnapshot): void {
    let route = snapshot.root;
    while (route.firstChild) route = route.firstChild;
    this.pageTitle.set(readPageTitle(route.data));
  }
}
