import {
  contactLinks,
  formatPeriod,
  groupTechnologies,
  technologyLabels,
  technologyName,
  type Language,
} from '@portfolio/core';
import {
  EDUCATION,
  EXPERIENCE,
  PERSON,
  TECHNOLOGIES,
  TECHNOLOGY_CATEGORIES,
  TECHNOLOGY_CATEGORY_ORDER,
} from '@portfolio/content';

/** A role, ready for the timeline. */
export interface RoleView {
  readonly title: string;
  readonly organisation: string;
  readonly period: string;
  readonly summary?: string;
  readonly highlights: readonly string[];
  readonly technologies: readonly string[];
}

/** The experience timeline in `language`. */
export function roleViews(language: Language): RoleView[] {
  return EXPERIENCE.map((role) => ({
    title: role.role,
    organisation: role.organisation,
    period: formatPeriod(role.period, language),
    summary: 'summary' in role ? role.summary[language] : undefined,
    highlights: role.highlights.map((highlight) => highlight[language]),
    technologies: technologyLabels(TECHNOLOGIES, role.technologies, language),
  }));
}

/** Skills grouped by category, with headings, in `language`. */
export function skillGroups(language: Language): { heading: string; skills: string[] }[] {
  return groupTechnologies(TECHNOLOGIES, TECHNOLOGY_CATEGORY_ORDER).map((group) => ({
    heading: TECHNOLOGY_CATEGORIES[group.category][language],
    skills: group.technologies.map((technology) => technologyName(technology, language)),
  }));
}

/** Education entries in `language`. */
export function educationViews(language: Language): { title: string; detail: string }[] {
  return EDUCATION.map((entry) => ({
    title: entry.title[language],
    detail: `${entry.institution[language]}, ${entry.year}`,
  }));
}

/** Public email first, then profiles. */
export const CONTACT_LINKS = contactLinks(PERSON);
