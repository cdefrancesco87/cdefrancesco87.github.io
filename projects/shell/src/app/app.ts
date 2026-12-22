import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import {
  LanguageService,
  ThemeService,
  type Language,
  type ThemePreference,
} from '@portfolio/core';
import { ChoiceSwitch, SiteLayout, type ChoiceOption } from '@portfolio/ui';
import { SHELL_TEXTS } from './content/shell-texts';

/** Site frame: header with navigation and switches, routed page, footer. */
@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, SiteLayout, ChoiceSwitch],
  templateUrl: './app.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  private readonly languageService = inject(LanguageService);
  private readonly themeService = inject(ThemeService);

  protected readonly texts = SHELL_TEXTS;
  protected readonly language = this.languageService.language;
  protected readonly themePreference = this.themeService.preference;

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
