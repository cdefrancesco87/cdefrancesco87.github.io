import { Injectable, InjectionToken, inject } from '@angular/core';
import { withImageUrls } from './article-images';
import type { ArticleCollection, ArticleSource } from './article-source';
import { parseSnapshot } from './snapshot';

/** Loads the raw snapshot file; a lazy chunk, fetched only when the blog needs it. */
export function loadSnapshotFile(): Promise<unknown> {
  return import('../../../snapshot/articles.json').then((module) => module.default);
}

/** The snapshot loader used by {@link SnapshotArticleSource}; replaced in tests. */
export const SNAPSHOT_LOADER = new InjectionToken<() => Promise<unknown>>('SNAPSHOT_LOADER', {
  providedIn: 'root',
  factory: () => loadSnapshotFile,
});

/**
 * Prefix of saved image urls: the site root, so the same url works in pages
 * prerendered at build time and in the running app.
 */
export const SNAPSHOT_BASE_URL = new InjectionToken<string>('SNAPSHOT_BASE_URL', {
  providedIn: 'root',
  factory: () => '/',
});

/** A url with a scheme (https:, data:…) is already absolute. */
const ABSOLUTE_URL = /^[a-z][a-z\d+.-]*:/i;

/** Thrown when the snapshot is missing or malformed. */
export class SnapshotUnavailableError extends Error {
  override readonly name = 'SnapshotUnavailableError';
}

/** Articles from the snapshot deployed with the site. */
@Injectable({ providedIn: 'root' })
export class SnapshotArticleSource implements ArticleSource {
  private readonly load = inject(SNAPSHOT_LOADER);
  private readonly baseUrl = inject(SNAPSHOT_BASE_URL);
  private collection?: Promise<ArticleCollection>;

  list(): Promise<ArticleCollection> {
    this.collection ??= this.read().catch((error: unknown) => {
      this.collection = undefined; // a later call (e.g. "try again") loads again
      throw error;
    });
    return this.collection;
  }

  private async read(): Promise<ArticleCollection> {
    const snapshot = parseSnapshot(await this.load());
    if (!snapshot) throw new SnapshotUnavailableError('The article snapshot is not usable');
    return {
      origin: 'snapshot',
      ...(snapshot.savedAt ? { savedAt: snapshot.savedAt } : {}),
      articles: snapshot.articles.map((article) =>
        withImageUrls(article, (url) => (ABSOLUTE_URL.test(url) ? url : `${this.baseUrl}${url}`)),
      ),
    };
  }
}
