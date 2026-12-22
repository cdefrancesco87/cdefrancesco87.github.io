import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import {
  emailHref,
  fullName,
  LanguageService,
  ThemeService,
  type Language,
  type ThemePreference,
} from '@portfolio/core';
import { PERSON } from '@portfolio/content';
import {
  ChoiceSwitch,
  LinkList,
  SiteLayout,
  type ChoiceOption,
  type ListLink,
} from '@portfolio/ui';
import { SHELL_TEXTS } from './data/shell-texts';

/** Site frame: header with navigation and switches, routed page, footer. */
@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, SiteLayout, ChoiceSwitch, LinkList],
  templateUrl: './app.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  private readonly languageService = inject(LanguageService);
  private readonly themeService = inject(ThemeService);

  protected readonly texts = SHELL_TEXTS;
  protected readonly language = this.languageService.language;
  protected readonly themePreference = this.themeService.preference;

  protected readonly name = fullName(PERSON);

  /** Public email first, then profiles, all from PERSON. */
  protected readonly contactLinks: ListLink[] = [
    { label: PERSON.email, href: emailHref(PERSON.email) },
    ...PERSON.profiles.map((profile) => ({
      label: profile.label,
      href: profile.url,
      external: true,
    })),
  ];

  protected readonly languageOptions: ChoiceOption<Language>[] = [
    { value: 'it', label: 'IT' },
    { value: 'en', label: 'EN' },
  ];

  protected readonly themeOptions = computed<ChoiceOption<ThemePreference>[]>(() => [
    { value: 'system', label: this.texts.themeSystem[this.language()] },
    { value: 'light', label: this.texts.themeLight[this.language()] },
    { value: 'dark', label: this.texts.themeDark[this.language()] },
  ]);

  protected chooseLanguage(language: Language): void {
    this.languageService.choose(language);
  }

  protected chooseTheme(preference: ThemePreference): void {
    this.themeService.choose(preference);
  }
}
