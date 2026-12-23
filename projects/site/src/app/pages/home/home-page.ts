import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PERSON } from '@portfolio/content';
import { fullName, LanguageService } from '@portfolio/core';
import { HOME_CONTENT } from '../../data/home-content';

/** Home: who the person is, then an index of the site's sections. */
@Component({
  selector: 'app-home-page',
  imports: [RouterLink],
  template: `
    <section class="flex flex-col gap-6">
      <p class="font-mono text-sm text-text-muted">{{ person.role[language()] }}</p>
      <h1 class="text-4xl font-semibold tracking-tight sm:text-5xl">{{ name }}</h1>
      <p class="max-w-prose text-lg leading-relaxed text-text-muted">
        {{ content.intro[language()] }}
      </p>
    </section>

    <nav class="mt-16" [attr.aria-label]="content.indexLabel[language()]">
      <h2 class="font-mono text-xs uppercase tracking-widest text-text-muted">
        {{ content.indexLabel[language()] }}
      </h2>
      <ol class="mt-4 border-t border-border">
        @for (entry of content.index; track entry.link) {
          <li class="border-b border-border">
            <a
              [routerLink]="entry.link"
              class="group grid grid-cols-[3rem_1fr] items-baseline gap-x-4 py-5 hover:text-accent"
            >
              <span class="font-mono text-sm text-text-muted">{{ entry.number }}</span>
              <span class="text-xl font-medium">{{ entry.label[language()] }}</span>
              <span class="col-start-2 text-sm text-text-muted">
                {{ entry.description[language()] }}
              </span>
            </a>
          </li>
        }
      </ol>
    </nav>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomePage {
  protected readonly content = HOME_CONTENT;
  protected readonly person = PERSON;
  protected readonly name = fullName(PERSON);
  protected readonly language = inject(LanguageService).language;
}
