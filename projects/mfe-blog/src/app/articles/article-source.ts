import { InjectionToken } from '@angular/core';
import type { Article } from './article';

/** Where a collection came from. Components only use it for the notice. */
export type ArticleOrigin = 'live' | 'snapshot';

/** Articles, newest first, with where they came from. */
export interface ArticleCollection {
  readonly origin: ArticleOrigin;
  /** When the snapshot was saved (ISO date-time); only for the snapshot. */
  readonly savedAt?: string;
  readonly articles: readonly Article[];
}

/**
 * The one way pages get articles. Implementations: snapshot (M4), live
 * Contentful and a policy choosing between them (M5).
 */
export interface ArticleSource {
  list(): Promise<ArticleCollection>;
}

export const ARTICLE_SOURCE = new InjectionToken<ArticleSource>('ARTICLE_SOURCE');
