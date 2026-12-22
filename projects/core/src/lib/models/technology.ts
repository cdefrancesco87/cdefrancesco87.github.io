import type { Language, Translation } from '../i18n/language.service';

/** A technology, tool or practice, defined once in the catalogue. */
export interface Technology<Category extends string = string> {
  /** Display name: a product name stays as is, a practice is translated. */
  readonly name: string | Translation;
  /** Category used to group skills. */
  readonly category: Category;
  /**
   * false: cited in experience or projects but not listed among the skills
   * (for example a stack used years ago). Defaults to true.
   */
  readonly inSkills?: boolean;
}

/**
 * A reference to a catalogue entry by its id, optionally with the versions
 * used (e.g. `{ id: 'angular', versions: '17–21' }`). Referring by id means a
 * typo is a compile error and every name is spelled in one place only.
 */
export type TechnologyRef<Id extends string> = Id | { readonly id: Id; readonly versions: string };

/** Skills of one category, in catalogue order. */
export interface TechnologyGroup<Category extends string> {
  readonly category: Category;
  readonly technologies: readonly Technology<Category>[];
}

/** The display name of a technology in `language`. */
export function technologyName(technology: Technology, language: Language): string {
  return typeof technology.name === 'string' ? technology.name : technology.name[language];
}

/** Groups the skills by category, in `categoryOrder`; empty categories are left out. */
export function groupTechnologies<Category extends string>(
  catalogue: Readonly<Record<string, Technology<Category>>>,
  categoryOrder: readonly Category[],
): TechnologyGroup<Category>[] {
  const skills = Object.values(catalogue).filter((technology) => technology.inSkills !== false);
  return categoryOrder
    .map((category) => ({
      category,
      technologies: skills.filter((technology) => technology.category === category),
    }))
    .filter((group) => group.technologies.length > 0);
}

/** Display labels for references, e.g. "Angular 17–21", "TypeScript". */
export function technologyLabels<Id extends string>(
  catalogue: Readonly<Record<Id, Technology>>,
  references: readonly TechnologyRef<Id>[],
  language: Language,
): string[] {
  return references.map((reference) => {
    if (typeof reference === 'string') return technologyName(catalogue[reference], language);
    return `${technologyName(catalogue[reference.id], language)} ${reference.versions}`;
  });
}
