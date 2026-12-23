import {
  formatPeriod,
  technologyLabels,
  type Language,
  type ProjectKind,
  type Translation,
} from '@portfolio/core';
import { PROJECTS, TECHNOLOGIES } from '@portfolio/content';
import type { ListLink } from '@portfolio/ui';

type ContentProject = (typeof PROJECTS)[number];

/** A project, ready to render in one language. */
export interface ProjectView {
  readonly slug: string;
  readonly kind: ProjectKind;
  readonly title: string;
  readonly summary: string;
  readonly period?: string;
  readonly highlights: readonly string[];
  readonly technologies: readonly string[];
  readonly links: readonly ListLink[];
}

/** The project with `slug`, if any. */
export function findProject(slug: string | null): ContentProject | undefined {
  return PROJECTS.find((project) => project.slug === slug);
}

/** Renders a project in `language`. */
export function projectView(project: ContentProject, language: Language): ProjectView {
  const links: readonly { label: Translation; url: string }[] =
    'links' in project ? project.links : [];
  return {
    slug: project.slug,
    kind: project.kind,
    title: project.title[language],
    summary: project.summary[language],
    period: 'period' in project ? formatPeriod(project.period, language) : undefined,
    highlights: project.highlights.map((highlight) => highlight[language]),
    technologies: technologyLabels(TECHNOLOGIES, project.technologies, language),
    links: links.map((link) => ({ label: link.label[language], href: link.url, external: true })),
  };
}

/** Projects of each kind, work first, in content order. */
export function projectGroups(
  language: Language,
): { kind: ProjectKind; projects: ProjectView[] }[] {
  const kinds: ProjectKind[] = ['work', 'personal'];
  return kinds.map((kind) => ({
    kind,
    projects: PROJECTS.filter((project) => project.kind === kind).map((project) =>
      projectView(project, language),
    ),
  }));
}
