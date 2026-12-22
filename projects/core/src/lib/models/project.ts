import type { Translation } from '../i18n/language.service';
import type { Period } from './experience';

/** Where a project comes from: a job, or done on one's own time. */
export type ProjectKind = 'work' | 'personal';

/** A link from a project to elsewhere, e.g. its repository. */
export interface ProjectLink {
  readonly label: Translation;
  readonly url: string;
}

/**
 * A project shown on /projects and /projects/:slug. `Citation` is the type
 * used to cite technologies (from the content catalogue).
 */
export interface Project<Citation> {
  /** URL segment: lowercase words joined by hyphens, unique. */
  readonly slug: string;
  readonly kind: ProjectKind;
  readonly title: Translation;
  /** One or two sentences for the list. */
  readonly summary: Translation;
  /** Omitted when the source gives no dates for the project itself. */
  readonly period?: Period;
  /** What was done, for the detail page. */
  readonly highlights: readonly Translation[];
  readonly technologies: readonly Citation[];
  readonly links?: readonly ProjectLink[];
}
