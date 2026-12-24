import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LanguageService } from '@portfolio/core';
import { BLOG_TEXTS } from '../../data/blog-texts';

/**
 * Last resort when no articles can be shown: points to the home page and the
 * contacts, pages the site always has (it may hide its projects).
 */
@Component({
  selector: 'blog-unavailable',
  imports: [RouterLink],
  template: `
    <div role="status" class="flex flex-col gap-4 rounded-md border border-border bg-surface p-6">
      <h2 class="text-xl font-semibold">{{ texts.unavailable[language()] }}</h2>
      <p class="text-text-muted">{{ texts.unavailableMessage[language()] }}</p>
      <p class="flex gap-6">
        <a routerLink="/" class="text-accent underline underline-offset-4">
          {{ texts.homeLink[language()] }}
        </a>
        <a routerLink="/about" fragment="contacts" class="text-accent underline underline-offset-4">
          {{ texts.aboutLink[language()] }}
        </a>
      </p>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BlogUnavailable {
  protected readonly texts = BLOG_TEXTS;
  protected readonly language = inject(LanguageService).language;
}
