/**
 * The rich text a {@link RichText} renders: a small, closed set of nodes.
 * Callers map their source format (e.g. Contentful) onto these through an
 * allow-list; anything else never reaches the page.
 */

/** A run of text with optional emphasis. */
export interface RichTextSpan {
  readonly kind: 'text';
  readonly text: string;
  readonly bold?: boolean;
  readonly italic?: boolean;
  readonly code?: boolean;
}

/** A link; `href` is already checked by the caller (http, https or mailto). */
export interface RichTextLink {
  readonly kind: 'link';
  readonly href: string;
  readonly spans: readonly RichTextSpan[];
}

export type RichTextInline = RichTextSpan | RichTextLink;

export type RichTextBlock =
  | { readonly kind: 'paragraph'; readonly inlines: readonly RichTextInline[] }
  | { readonly kind: 'heading'; readonly level: 2 | 3; readonly inlines: readonly RichTextInline[] }
  | {
      readonly kind: 'list';
      readonly ordered: boolean;
      readonly items: readonly (readonly RichTextBlock[])[];
    }
  | { readonly kind: 'quote'; readonly blocks: readonly RichTextBlock[] }
  | { readonly kind: 'rule' }
  | {
      readonly kind: 'image';
      readonly src: string;
      readonly alt: string;
      readonly width?: number;
      readonly height?: number;
    };
