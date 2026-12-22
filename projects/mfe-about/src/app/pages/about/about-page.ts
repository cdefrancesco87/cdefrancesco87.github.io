import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { LanguageService } from '@portfolio/core';
import { LinkList, SectionHeading, TagList, TimelineEntry } from '@portfolio/ui';
import { ABOUT_CONTENT } from '../../data/about-content';
import { CONTACT_LINKS, educationViews, roleViews, skillGroups } from './about-view';

/** About page: profile, experience, skills, education and contacts. */
@Component({
  selector: 'about-page',
  imports: [SectionHeading, TimelineEntry, TagList, LinkList],
  templateUrl: './about-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AboutPage {
  protected readonly content = ABOUT_CONTENT;
  protected readonly language = inject(LanguageService).language;
  protected readonly roles = computed(() => roleViews(this.language()));
  protected readonly skills = computed(() => skillGroups(this.language()));
  protected readonly education = computed(() => educationViews(this.language()));
  protected readonly contactLinks = CONTACT_LINKS;
}
