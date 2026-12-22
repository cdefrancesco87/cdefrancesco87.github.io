import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { LanguageService } from '@portfolio/core';
import { LinkList, SectionHeading, TagList, PageIntro } from '@portfolio/ui';
import { PROJECTS_TEXTS } from '../../data/projects-texts';
import { findProject, projectView } from '../project-view';

/** /projects/:slug: one project, or "not found" with a way back to the list. */
@Component({
  selector: 'projects-detail-page',
  imports: [PageIntro, RouterLink, SectionHeading, TagList, LinkList],
  templateUrl: './project-detail-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectDetailPage {
  protected readonly texts = PROJECTS_TEXTS;
  protected readonly language = inject(LanguageService).language;
  private readonly slug = signal<string | null>(null);
  protected readonly project = computed(() => {
    const project = findProject(this.slug());
    return project ? projectView(project, this.language()) : undefined;
  });

  constructor() {
    // Not toSignal: @angular/core/rxjs-interop is not shared by the shell, so a
    // remote's own copy would run against a second Angular core (NG0203).
    const subscription = inject(ActivatedRoute).paramMap.subscribe((params) => {
      this.slug.set(params.get('slug'));
    });
    inject(DestroyRef).onDestroy(() => {
      subscription.unsubscribe();
    });
  }
}
