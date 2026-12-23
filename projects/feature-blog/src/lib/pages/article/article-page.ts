import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  signal,
  untracked,
} from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { asyncValue, LanguageService, type Language } from '@portfolio/core';
import { RichText, TagList, PageIntro } from '@portfolio/ui';
import { ARTICLE_SOURCE } from '../../articles/article-source';
import { resolvedArticles } from '../../articles/resolved-articles';
import { BLOG_TEXTS } from '../../data/blog-texts';
import { articleDate, findBySlug, tagLabel } from '../article-view';
import { BlogUnavailable } from '../blog-unavailable/blog-unavailable';

/**
 * /blog/:slug: the article in its slug's language. When the reader switches
 * language and a translation exists, it moves to the translated slug.
 */
@Component({
  selector: 'blog-article-page',
  imports: [PageIntro, RouterLink, RichText, TagList, BlogUnavailable],
  templateUrl: './article-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ArticlePage {
  protected readonly texts = BLOG_TEXTS;
  protected readonly language = inject(LanguageService).language;
  private readonly source = inject(ARTICLE_SOURCE);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  protected readonly collection = asyncValue(
    () => this.source.list(),
    resolvedArticles(this.route),
  );
  private readonly slug = signal<string | null>(null);

  protected readonly found = computed(() =>
    findBySlug(this.collection.value()?.articles ?? [], this.slug()),
  );

  protected readonly shown = computed(() => {
    const found = this.found();
    if (!found) return undefined;
    const { article, language } = found;
    const version = article.versions[language] ?? article.versions.it;
    const reader = this.language();
    return {
      language,
      version,
      date: articleDate(article.publishDate, reader),
      tags: article.tags.map((tag) => tagLabel(tag, reader)),
      cover: article.cover && { ...article.cover, alt: article.cover.alt[language] ?? '' },
      onlyIn: reader !== language && !article.versions[reader],
    };
  });

  constructor() {
    const subscription = this.route.paramMap.subscribe((params) => {
      this.slug.set(params.get('slug'));
    });
    inject(DestroyRef).onDestroy(() => {
      subscription.unsubscribe();
    });
    this.followLanguageSwitch();
  }

  /** On a language switch (not on first load), go to the translated slug if there is one. */
  private followLanguageSwitch(): void {
    let previous: Language | undefined;
    effect(() => {
      const language = this.language();
      const changed = previous !== undefined && previous !== language;
      previous = language;
      if (!changed) return;
      const target = untracked(() => this.found()?.article.versions[language]?.slug);
      if (target && target !== untracked(this.slug)) {
        void this.router.navigate(['..', target], { relativeTo: this.route });
      }
    });
  }
}
