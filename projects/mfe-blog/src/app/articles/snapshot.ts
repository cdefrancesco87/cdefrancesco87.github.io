import type { Article } from './article';
import { isObject } from './contentful-reading';

/**
 * The snapshot deployed with the site: up to SNAPSHOT_SIZE latest articles,
 * complete, written by tools/refresh-blog-snapshot.mjs. A cover saved with
 * the snapshot has a url relative to the blog remote ("snapshot-covers/…").
 */
export interface ArticleSnapshot {
  readonly savedAt: string | null;
  readonly articles: readonly Article[];
}

/** Folder, relative to the blog remote, where snapshot covers are served. */
export const SNAPSHOT_COVERS_PATH = 'snapshot-covers';

/** The snapshot if it has the expected shape, else undefined (not usable). */
export function parseSnapshot(value: unknown): ArticleSnapshot | undefined {
  if (!isObject(value) || !Array.isArray(value['articles'])) return undefined;
  const savedAt = value['savedAt'];
  if (savedAt !== null && typeof savedAt !== 'string') return undefined;
  const articles = value['articles'] as unknown[];
  const usable = articles.every(
    (article) =>
      isObject(article) && isObject(article['versions']) && isObject(article['versions']['it']),
  );
  return usable ? { savedAt, articles: articles as Article[] } : undefined;
}
