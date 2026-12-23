import type { Language } from '@portfolio/core';
import type { RichTextBlock } from '@portfolio/ui';

/** URL-safe slug: lowercase words joined by single hyphens (as in the migration). */
export const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/** An article in one language: present only when every field is filled. */
export interface ArticleVersion {
  readonly slug: string;
  readonly title: string;
  readonly excerpt: string;
  readonly body: readonly RichTextBlock[];
}

/** An image with its size and alt text per language. */
export interface ArticleImage {
  readonly url: string;
  readonly width?: number;
  readonly height?: number;
  readonly alt: Partial<Record<Language, string>>;
}

/** An article with its versions; the default language (it) is always there. */
export interface Article {
  readonly id: string;
  /** "YYYY-MM-DD"; newest first means by this date. */
  readonly publishDate: string;
  readonly tags: readonly string[];
  readonly cover?: ArticleImage;
  readonly versions: { readonly it: ArticleVersion; readonly en?: ArticleVersion };
}

/** Locale code in Contentful for each site language. */
export type ContentfulLocales = Readonly<Record<Language, string>>;

/** Thrown when Contentful data does not have the expected shape. */
export class ArticleValidationError extends Error {
  override readonly name = 'ArticleValidationError';
}
