import type { Language } from '@portfolio/core';
import type { RichTextBlock, RichTextInline, RichTextSpan } from '@portfolio/ui';
import { ArticleValidationError, type ContentfulLocales } from './article';
import { CONTENTFUL_LOCALES } from './contentful-config';
import { isObject, linkId, readImage, type JsonObject } from './contentful-reading';

/**
 * The allow-list: Contentful rich text node types the site renders, mapped to
 * ui nodes. Anything else (tables, embedded entries, h1…) is dropped. Kept in
 * step with enabledNodeTypes in contentful/migrations/0001-create-article.cjs.
 */
type BlockMapper = (node: JsonObject, context: Context) => RichTextBlock | undefined;

interface Context {
  readonly language: Language;
  readonly locales: ContentfulLocales;
  readonly assets: ReadonlyMap<string, JsonObject>;
}

const SAFE_LINK = /^(https?:|mailto:)/i;
const MARKS = ['bold', 'italic', 'code'] as const;

function children(node: JsonObject): JsonObject[] {
  const content = node['content'];
  return Array.isArray(content) ? content.filter(isObject) : [];
}

function span(node: JsonObject): RichTextSpan | undefined {
  if (node['nodeType'] !== 'text' || typeof node['value'] !== 'string') return undefined;
  const marks = Array.isArray(node['marks']) ? node['marks'].filter(isObject) : [];
  const types = new Set(marks.map((mark) => mark['type']));
  const result: { -readonly [K in keyof RichTextSpan]: RichTextSpan[K] } = {
    kind: 'text',
    text: node['value'],
  };
  for (const mark of MARKS) if (types.has(mark)) result[mark] = true;
  return result;
}

function spans(node: JsonObject): RichTextSpan[] {
  return children(node).flatMap((child) => span(child) ?? []);
}

function inline(node: JsonObject): RichTextInline[] {
  if (node['nodeType'] !== 'hyperlink') return [span(node) ?? []].flat();
  const uri = isObject(node['data']) ? node['data']['uri'] : undefined;
  if (typeof uri === 'string' && SAFE_LINK.test(uri)) {
    return [{ kind: 'link', href: uri, spans: spans(node) }];
  }
  return spans(node);
}

function inlines(node: JsonObject): RichTextInline[] {
  return children(node).flatMap(inline);
}

function blocks(node: JsonObject, context: Context): RichTextBlock[] {
  return children(node).flatMap((child) => mapBlock(child, context) ?? []);
}

function list(ordered: boolean): BlockMapper {
  return (node, context) => ({
    kind: 'list',
    ordered,
    items: children(node)
      .filter((item) => item['nodeType'] === 'list-item')
      .map((item) => blocks(item, context)),
  });
}

function image(node: JsonObject, context: Context): RichTextBlock | undefined {
  const target = isObject(node['data']) ? node['data']['target'] : undefined;
  const asset = context.assets.get(linkId(target) ?? '');
  const picture = asset && readImage(asset, context.locales);
  if (!picture) return undefined;
  return {
    kind: 'image',
    src: picture.url,
    alt: picture.alt[context.language] ?? '',
    width: picture.width,
    height: picture.height,
  };
}

const BLOCKS: Readonly<Partial<Record<string, BlockMapper>>> = {
  paragraph: (node) => ({ kind: 'paragraph', inlines: inlines(node) }),
  'heading-2': (node) => ({ kind: 'heading', level: 2, inlines: inlines(node) }),
  'heading-3': (node) => ({ kind: 'heading', level: 3, inlines: inlines(node) }),
  'unordered-list': list(false),
  'ordered-list': list(true),
  blockquote: (node, context) => ({ kind: 'quote', blocks: blocks(node, context) }),
  hr: () => ({ kind: 'rule' }),
  'embedded-asset-block': image,
};

function mapBlock(node: JsonObject, context: Context): RichTextBlock | undefined {
  const mapper = BLOCKS[String(node['nodeType'])];
  return mapper ? mapper(node, context) : undefined;
}

/**
 * Maps a Contentful rich text document to ui rich text, through the
 * allow-list. Links keep only http, https and mailto targets; images need
 * their asset in `assets` (from the response's includes).
 */
export function mapRichText(
  document: unknown,
  language: Language,
  assets: ReadonlyMap<string, JsonObject>,
  locales: ContentfulLocales = CONTENTFUL_LOCALES,
): RichTextBlock[] {
  if (!isObject(document) || document['nodeType'] !== 'document') {
    throw new ArticleValidationError('body is not a rich text document');
  }
  return blocks(document, { language, locales, assets });
}
