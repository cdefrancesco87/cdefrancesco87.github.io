import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { contactLinks, fullName, LanguageService, type Language } from '@portfolio/core';
import { PERSON } from '@portfolio/content';
import { CollapsibleNav, LanguageFlag, LinkList, SantaSprite, SiteLayout } from '@portfolio/ui';
import { ARCADE_URL, SITE_FEATURES } from './data/site-features';
import { SITE_TEXTS } from './data/site-texts';

/** Site frame: header with navigation and switches, routed page, footer. */
@Component({
  selector: 'app-root',
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    SiteLayout,
    CollapsibleNav,
    LanguageFlag,
    LinkList,
    SantaSprite,
  ],
  templateUrl: './app.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  private readonly languageService = inject(LanguageService);

  protected readonly texts = SITE_TEXTS;
  protected readonly features = SITE_FEATURES;
  protected readonly arcadeUrl = ARCADE_URL;
  protected readonly language = this.languageService.language;

  protected readonly name = fullName(PERSON);

  /** Public email first, then profiles, all from PERSON. */
  protected readonly contactLinks = contactLinks(PERSON);

  /** The language not in use: the flag button switches to it. */
  protected readonly otherLanguage = computed<Language>(() =>
    this.language() === 'it' ? 'en' : 'it',
  );

  protected chooseLanguage(language: Language): void {
    this.languageService.choose(language);
  }
}
