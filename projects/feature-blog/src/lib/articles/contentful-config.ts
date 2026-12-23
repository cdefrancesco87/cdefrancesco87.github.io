import type { ContentfulLocales } from './article';

/** Contentful locale code of each site language. it is the space's default. */
export const CONTENTFUL_LOCALES: ContentfulLocales = { it: 'it', en: 'en' };

/** How many of the latest articles the snapshot keeps (it may hold fewer). */
export const SNAPSHOT_SIZE = 5;

/** The content type id created by contentful/migrations/0001-create-article.cjs. */
export const ARTICLE_CONTENT_TYPE = 'article';
