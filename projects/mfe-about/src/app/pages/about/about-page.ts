import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { LanguageService } from '@portfolio/core';
import { ABOUT_CONTENT } from '../../content/about-content';

/** About page: profile. Experience, skills and contacts arrive in milestone M2. */
@Component({
  selector: 'about-page',
  template: `
    <article class="flex flex-col gap-6">
      <h1 class="text-3xl font-semibold tracking-tight sm:text-4xl">
        {{ content.title[language()] }}
      </h1>
      <p class="max-w-prose text-lg leading-relaxed text-text-muted">
        {{ content.profile[language()] }}
      </p>
    </article>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AboutPage {
  protected readonly content = ABOUT_CONTENT;
  protected readonly language = inject(LanguageService).language;
}
