import { Injectable, InjectionToken, inject } from '@angular/core';
import type { Article } from './article';
import type { ArticleCollection, ArticleSource } from './article-source';
import { parseSnapshot } from './snapshot';

/** Loads the raw snapshot; a lazy chunk, fetched only when the blog needs it. */
export const SNAPSHOT_LOADER = new InjectionToken<() => Promise<unknown>>('SNAPSHOT_LOADER', {
  providedIn: 'root',
  factory: () => () => import('../../../snapshot/articles.json').then((module) => module.default),
});

/** Base url of the blog remote's files, so snapshot covers resolve in the site and standalone. */
export const REMOTE_BASE_URL = new InjectionToken<string>('REMOTE_BASE_URL', {
  providedIn: 'root',
  factory: () => new URL('./', import.meta.url).href,
});

/** Thrown when the snapshot is missing or malformed. */
export class SnapshotUnavailableError extends Error {
  override readonly name = 'SnapshotUnavailableError';
}

/** Articles from the snapshot deployed with the site. */
@Injectable({ providedIn: 'root' })
export class SnapshotArticleSource implements ArticleSource {
  private readonly load = inject(SNAPSHOT_LOADER);
  private readonly baseUrl = inject(REMOTE_BASE_URL);
  private collection?: Promise<ArticleCollection>;

  list(): Promise<ArticleCollection> {
    this.collection ??= this.read();
    return this.collection;
  }

  private async read(): Promise<ArticleCollection> {
    const snapshot = parseSnapshot(await this.load());
    if (!snapshot) throw new SnapshotUnavailableError('The article snapshot is not usable');
    return {
      origin: 'snapshot',
      ...(snapshot.savedAt ? { savedAt: snapshot.savedAt } : {}),
      articles: snapshot.articles.map((article) => this.withAbsoluteCover(article)),
    };
  }

  private withAbsoluteCover(article: Article): Article {
    if (!article.cover || /^https?:/.test(article.cover.url)) return article;
    return {
      ...article,
      cover: { ...article.cover, url: new URL(article.cover.url, this.baseUrl).href },
    };
  }
}
