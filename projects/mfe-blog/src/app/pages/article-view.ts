import { formatDay, technologyName, type Language } from '@portfolio/core';
import { TECHNOLOGIES } from '@portfolio/content';
import type { Article, ArticleVersion } from '../articles/article';

/** An article version picked for a reader, with its language. */
export interface ShownVersion {
  readonly language: Language;
  readonly version: ArticleVersion;
  /** True when the reader's language had no translation. */
  readonly fallback: boolean;
}

/** The version in `language`, or the Italian one marked as a fallback. */
export function versionFor(article: Article, language: Language): ShownVersion {
  const version = article.versions[language];
  if (version) return { language, version, fallback: false };
  return { language: 'it', version: article.versions.it, fallback: true };
}

/** The article and language a slug points to, if any. */
export function findBySlug(
  articles: readonly Article[],
  slug: string | null,
): { article: Article; language: Language } | undefined {
  for (const article of articles) {
    for (const language of ['it', 'en'] as const) {
      if (article.versions[language]?.slug === slug) return { article, language };
    }
  }
  return undefined;
}

const CATALOGUE = new Map(
  Object.entries(TECHNOLOGIES).map(([id, technology]) => [id.toLowerCase(), technology]),
);

/** A tag's display name: the catalogue name when it names a technology ("tanstack-query"). */
export function tagLabel(tag: string, language: Language): string {
  const technology = CATALOGUE.get(tag.replaceAll('-', ''));
  return technology ? technologyName(technology, language) : tag;
}

/** "10 dicembre 2026" for an article date or a snapshot timestamp. */
export function articleDate(date: string, language: Language): string {
  return formatDay(date, language);
}
