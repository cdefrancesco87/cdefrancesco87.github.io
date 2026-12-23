import { inject } from '@angular/core';
import type { ActivatedRoute, ResolveFn } from '@angular/router';
import { settle, type Settled } from '@portfolio/core';
import { ARTICLE_SOURCE, type ArticleCollection } from './article-source';

/** Route data key of the articles loaded before a blog page opens. */
export const ARTICLES_KEY = 'articles';

/**
 * Loads the articles before a blog page opens, so the page renders them at
 * once: at build time the prerendered HTML holds them, and in the browser the
 * first render matches that HTML instead of showing "loading".
 */
export const resolveArticles: ResolveFn<Settled<ArticleCollection>> = () =>
  settle(inject(ARTICLE_SOURCE).list());

/** The articles resolved for `route`, if its route resolved them. */
export function resolvedArticles(route: ActivatedRoute): Settled<ArticleCollection> | undefined {
  return route.snapshot.data[ARTICLES_KEY] as Settled<ArticleCollection> | undefined;
}
