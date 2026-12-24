import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PERSON } from '@portfolio/content';
import { fullName, LanguageService } from '@portfolio/core';
import type { Translation } from '@portfolio/core';
import { HOME_CONTENT, type HomeIndexEntry } from '../../data/home-content';
import { SITE_FEATURES } from '../../data/site-features';
import { SITE_TEXTS } from '../../data/site-texts';

/** An index entry as shown: numbered by its place among the entries shown. */
interface ShownEntry {
  readonly number: string;
  readonly label: Translation;
  readonly description: Translation;
  readonly link?: string;
  readonly href?: string;
}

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
      <ol class="mt-4 grid gap-x-6 border-t border-border sm:grid-cols-3 sm:border-t-0">
        @for (entry of entries; track entry.number) {
          <li class="border-b border-border sm:border-t">
            @if (entry.link) {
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
            } @else {
              <a
                [href]="entry.href"
                target="_blank"
                rel="noopener noreferrer"
                class="group grid grid-cols-[3rem_1fr] items-baseline gap-x-4 py-5 hover:text-festive"
              >
                <span class="font-mono text-sm text-festive">{{ entry.number }}</span>
                <span class="text-xl font-medium">{{ entry.label[language()] }} ↗</span>
                <span class="col-start-2 text-sm text-text-muted">
                  {{ entry.description[language()]
                  }}<span class="sr-only"> ({{ opensInNewTab[language()] }})</span>
                </span>
              </a>
            }
          </li>
        }
      </ol>
    </nav>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomePage {
  protected readonly content = HOME_CONTENT;
  protected readonly opensInNewTab = SITE_TEXTS.opensInNewTab;
  protected readonly entries: ShownEntry[] = (HOME_CONTENT.index as readonly HomeIndexEntry[])
    .filter((entry) => entry.feature === undefined || SITE_FEATURES[entry.feature])
    .map((entry, index) => ({
      number: String(index + 1).padStart(2, '0'),
      label: entry.label,
      description: entry.description,
      ...('link' in entry ? { link: entry.link } : { href: entry.href }),
    }));
  protected readonly person = PERSON;
  protected readonly name = fullName(PERSON);
  protected readonly language = inject(LanguageService).language;
}
