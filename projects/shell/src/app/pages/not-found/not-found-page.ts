import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LanguageService } from '@portfolio/core';
import { SHELL_TEXTS } from '../../content/shell-texts';

/** Page for any URL that matches no route. */
@Component({
  selector: 'app-not-found-page',
  imports: [RouterLink],
  template: `
    <section class="flex flex-col items-start gap-4">
      <p class="font-mono text-sm text-text-muted">404</p>
      <h1 class="text-3xl font-semibold tracking-tight">{{ texts.notFoundTitle[language()] }}</h1>
      <p class="text-text-muted">{{ texts.notFoundMessage[language()] }}</p>
      <a routerLink="/" class="text-accent underline underline-offset-4 hover:text-accent-hover">
        {{ texts.backHome[language()] }}
      </a>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotFoundPage {
  protected readonly texts = SHELL_TEXTS;
  protected readonly language = inject(LanguageService).language;
}
