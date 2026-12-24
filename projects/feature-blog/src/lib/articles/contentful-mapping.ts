import type { Language } from '@portfolio/core';
import {
  ArticleValidationError,
  SLUG_PATTERN,
  type Article,
  type ArticleVersion,
  type ContentfulLocales,
} from './article';
import { CONTENTFUL_LOCALES } from './contentful-config';
import {
  isObject,
  linkId,
  localized,
  readImage,
  requireObject,
  text,
  type JsonObject,
} from './contentful-reading';
import { mapRichText } from './rich-text-mapping';

export { ArticleValidationError } from './article';
export { mapRichText } from './rich-text-mapping';

const DATE = /^\d{4}-\d{2}-\d{2}/;

interface Context {
  readonly locales: ContentfulLocales;
  readonly assets: ReadonlyMap<string, JsonObject>;
}

function includedAssets(response: JsonObject): Map<string, JsonObject> {
  const includes = isObject(response['includes']) ? response['includes'] : {};
  const assets = Array.isArray(includes['Asset']) ? includes['Asset'].filter(isObject) : [];
  return new Map(
    assets.flatMap((asset) => {
      const id = linkId(asset);
      return id ? [[id, asset] as const] : [];
    }),
  );
}

/** The version in `language`, or undefined unless title, slug, excerpt and body are all filled. */
function version(
  fields: JsonObject,
  language: Language,
  context: Context,
): ArticleVersion | undefined {
  const locale = context.locales[language];
  const title = text(localized(fields, 'title', locale));
  const slug = text(localized(fields, 'slug', locale));
  const excerpt = text(localized(fields, 'excerpt', locale));
  const body = localized(fields, 'body', locale);
  if (!title || !slug || !excerpt || body === undefined) return undefined;
  if (!SLUG_PATTERN.test(slug)) throw new ArticleValidationError(`slug "${slug}" is not url-safe`);
  return {
    slug,
    title,
    excerpt,
    body: mapRichText(body, language, context.assets, context.locales),
  };
}

function tags(fields: JsonObject, locale: string): string[] {
  const value = localized(fields, 'tags', locale);
  return Array.isArray(value) ? value.flatMap((tag) => text(tag) ?? []) : [];
}

function readPublishDate(fields: JsonObject, id: string, locale: string): string {
  const publishDate = text(localized(fields, 'publishDate', locale));
  if (!publishDate || !DATE.test(publishDate)) {
    throw new ArticleValidationError(`article ${id} has no valid publish date`);
  }
  return publishDate.slice(0, 10);
}

function mapArticle(entry: unknown, context: Context): Article {
  const sys = requireObject(requireObject(entry, 'entry')['sys'], 'entry sys');
  const fields = requireObject(requireObject(entry, 'entry')['fields'], 'entry fields');
  const id = text(sys['id']) ?? '?';
  const it = version(fields, 'it', context);
  if (!it) throw new ArticleValidationError(`article ${id} misses the default language`);
  const publishDate = readPublishDate(fields, id, context.locales.it);
  const coverAsset = context.assets.get(
    linkId(localized(fields, 'cover', context.locales.it)) ?? '',
  );
  const cover = coverAsset && readImage(coverAsset, context.locales);
  const en = version(fields, 'en', context);
  return {
    id,
    publishDate,
    tags: tags(fields, context.locales.it),
    ...(cover ? { cover } : {}),
    versions: en ? { it, en } : { it },
  };
}

/**
 * Throws unless every slug, in either language, belongs to one article. Both
 * languages of the same article may share a slug: the page then shows the
 * reader's language.
 */
export function assertUniqueSlugs(articles: readonly Article[]): void {
  const seen = new Set<string>();
  for (const article of articles) {
    for (const slug of new Set(Object.values(article.versions).map((version) => version.slug))) {
      if (seen.has(slug)) throw new ArticleValidationError(`slug "${slug}" is used twice`);
      seen.add(slug);
    }
  }
}

/**
 * Maps a Content Delivery API entry collection (fetched with `locale=*`) to
 * articles, newest first. Throws {@link ArticleValidationError} when the data
 * does not have the expected shape: callers then fall back, never show it.
 */
export function mapArticles(
  response: unknown,
  locales: ContentfulLocales = CONTENTFUL_LOCALES,
): Article[] {
  if (!isObject(response) || !Array.isArray(response['items'])) {
    throw new ArticleValidationError('response is not an entry collection');
  }
  const context = { locales, assets: includedAssets(response) };
  const articles = response['items'].map((entry) => mapArticle(entry, context));
  assertUniqueSlugs(articles);
  return articles.sort((a, b) => b.publishDate.localeCompare(a.publishDate));
}
