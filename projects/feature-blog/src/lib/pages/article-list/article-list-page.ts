import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { asyncValue, LanguageService } from '@portfolio/core';
import { LinkCard, PageIntro } from '@portfolio/ui';
import { ARTICLE_SOURCE } from '../../articles/article-source';
import { resolvedArticles } from '../../articles/resolved-articles';
import { BLOG_TEXTS } from '../../data/blog-texts';
import { articleDate, tagLabel, versionFor } from '../article-view';
import { BlogUnavailable } from '../blog-unavailable/blog-unavailable';

/** /blog: the articles, newest first, each in the reader's language when translated. */
@Component({
  selector: 'blog-article-list-page',
  imports: [PageIntro, LinkCard, BlogUnavailable],
  templateUrl: './article-list-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ArticleListPage {
  protected readonly texts = BLOG_TEXTS;
  protected readonly language = inject(LanguageService).language;
  private readonly source = inject(ARTICLE_SOURCE);
  protected readonly collection = asyncValue(
    () => this.source.list(),
    resolvedArticles(inject(ActivatedRoute)),
  );

  protected readonly savedOn = computed(() => {
    const savedAt = this.collection.value()?.savedAt;
    return savedAt ? articleDate(savedAt, this.language()) : undefined;
  });

  protected readonly cards = computed(() => {
    const language = this.language();
    return (this.collection.value()?.articles ?? []).map((article) => {
      const shown = versionFor(article, language);
      const onlyIn = shown.fallback
        ? ` · ${this.texts.onlyIn[language]} ${this.texts.languageName[shown.language][language]}`
        : '';
      return {
        id: article.id,
        lang: shown.language,
        title: shown.version.title,
        slug: shown.version.slug,
        excerpt: shown.version.excerpt,
        meta: `${articleDate(article.publishDate, language)}${onlyIn}`,
        tags: article.tags.map((tag) => tagLabel(tag, language)),
      };
    });
  });
}
