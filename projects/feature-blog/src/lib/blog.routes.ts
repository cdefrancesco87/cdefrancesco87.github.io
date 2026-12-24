import { inject } from '@angular/core';
import type { ActivatedRouteSnapshot, ResolveFn, Routes } from '@angular/router';
import { PAGE_TITLE_KEY, withPageTitle, type Language, type Translation } from '@portfolio/core';
import { ARTICLE_SOURCE } from './articles/article-source';
import { ARTICLES_KEY, resolveArticles } from './articles/resolved-articles';
import { SnapshotArticleSource } from './articles/snapshot-article-source';
import { BLOG_TEXTS } from './data/blog-texts';
import { ArticlePage } from './pages/article/article-page';
import { ArticleListPage } from './pages/article-list/article-list-page';
import { findBySlug } from './pages/article-view';

/**
 * Page title of an article page: its title in the slug's language (in each
 * language whose version has that slug), or "not found".
 */
export const articlePageTitle: ResolveFn<Translation> = async (route: ActivatedRouteSnapshot) => {
  try {
    const { articles } = await inject(ARTICLE_SOURCE).list();
    const slug = route.paramMap.get('slug');
    const found = findBySlug(articles, slug);
    if (!found) return BLOG_TEXTS.notFound;
    const { versions } = found.article;
    const title = (versions[found.language] ?? versions.it).title;
    const titleIn = (language: Language) => {
      const version = versions[language];
      return version?.slug === slug ? version.title : title;
    };
    return { it: titleIn('it'), en: titleIn('en') };
  } catch {
    return BLOG_TEXTS.title;
  }
};

/**
 * Routes of the blog section, mounted by the site under /blog. Articles come from the snapshot deployed with the site (M4).
 */
export const routes: Routes = [
  {
    path: '',
    providers: [{ provide: ARTICLE_SOURCE, useExisting: SnapshotArticleSource }],
    resolve: { [ARTICLES_KEY]: resolveArticles },
    children: [
      { path: '', component: ArticleListPage, data: withPageTitle(BLOG_TEXTS.title) },
      { path: ':slug', component: ArticlePage, resolve: { [PAGE_TITLE_KEY]: articlePageTitle } },
    ],
  },
];
