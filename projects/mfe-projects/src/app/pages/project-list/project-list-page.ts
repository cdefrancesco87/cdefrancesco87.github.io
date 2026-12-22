import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { LanguageService } from '@portfolio/core';
import { LinkCard, SectionHeading } from '@portfolio/ui';
import { PROJECTS_TEXTS } from '../../data/projects-texts';
import { projectGroups } from '../project-view';

/** /projects: work projects, then personal ones, each linking to its page. */
@Component({
  selector: 'projects-list-page',
  imports: [LinkCard, SectionHeading],
  template: `
    <div class="flex flex-col gap-12">
      <header class="flex flex-col gap-4">
        <h1 class="text-3xl font-semibold tracking-tight sm:text-4xl">
          {{ texts.title[language()] }}
        </h1>
        <p class="max-w-prose text-lg text-text-muted">{{ texts.intro[language()] }}</p>
      </header>
      @for (group of groups(); track group.kind; let index = $index) {
        <section [attr.aria-labelledby]="group.kind" class="flex flex-col gap-6">
          <ui-section-heading [number]="'0' + (index + 1)" [headingId]="group.kind">
            {{ texts.kinds[group.kind][language()] }}
          </ui-section-heading>
          <div class="grid gap-4 sm:grid-cols-2">
            @for (project of group.projects; track project.slug) {
              <ui-link-card
                [title]="project.title"
                [link]="project.slug"
                [meta]="project.period"
                [summary]="project.summary"
                [tagsLabel]="texts.technologies[language()]"
                [tags]="project.technologies"
              />
            }
          </div>
        </section>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectListPage {
  protected readonly texts = PROJECTS_TEXTS;
  protected readonly language = inject(LanguageService).language;
  protected readonly groups = computed(() => projectGroups(this.language()));
}
