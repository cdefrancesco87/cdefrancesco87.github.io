import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { contactLinks, fullName, LanguageService, type Language } from '@portfolio/core';
import { PERSON } from '@portfolio/content';
import { ChoiceSwitch, LinkList, SiteLayout, type ChoiceOption } from '@portfolio/ui';
import { SITE_TEXTS } from './data/site-texts';

/** Site frame: header with navigation and switches, routed page, footer. */
@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, SiteLayout, ChoiceSwitch, LinkList],
  templateUrl: './app.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  private readonly languageService = inject(LanguageService);

  protected readonly texts = SITE_TEXTS;
  protected readonly language = this.languageService.language;

  protected readonly name = fullName(PERSON);

  /** Public email first, then profiles, all from PERSON. */
  protected readonly contactLinks = contactLinks(PERSON);

  protected readonly languageOptions: ChoiceOption<Language>[] = [
    { value: 'it', label: 'IT' },
    { value: 'en', label: 'EN' },
  ];

  protected chooseLanguage(language: Language): void {
    this.languageService.choose(language);
  }
}
