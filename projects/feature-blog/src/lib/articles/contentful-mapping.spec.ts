import {
  contentfulResponse,
  coverAsset,
  document,
  newerArticle,
  olderArticle,
} from './contentful-fixture';
import { ArticleValidationError, mapArticles, mapRichText } from './contentful-mapping';

const LOCALES = { it: 'it', en: 'en' } as const;
const NO_ASSETS = new Map<string, never>();

function text(value: string, marks: string[] = []) {
  return { nodeType: 'text', value, marks: marks.map((type) => ({ type })), data: {} };
}

describe('mapArticles', () => {
  it('maps every article, newest first, with one version per filled language', () => {
    const [newer, older] = mapArticles(contentfulResponse(), LOCALES);

    expect(newer.id).toBe('entry-2');
    expect(newer.publishDate).toBe('2026-12-10');
    expect(newer.versions.it.slug).toBe('segnali-in-pratica');
    expect(newer.versions.en?.title).toBe('Signals in practice');
    expect(newer.tags).toEqual(['angular', 'signals']);
    expect(older.versions.en).toBeUndefined();
    expect(older.tags).toEqual([]);
  });

  it('resolves the cover with an absolute https url, size and alt text per language', () => {
    const [newer, older] = mapArticles(contentfulResponse(), LOCALES);

    expect(newer.cover).toEqual({
      url: 'https://images.ctfassets.net/space/cover-1/hash/chart.png',
      width: 1600,
      height: 900,
      alt: { it: 'Grafico dei rilasci', en: 'Release chart' },
    });
    expect(older.cover).toBeUndefined();
  });

  it('leaves out a cover whose asset was not included', () => {
    const [newer] = mapArticles(contentfulResponse({ assets: [] }), LOCALES);

    expect(newer.cover).toBeUndefined();
  });

  it('treats a half-filled translation as missing', () => {
    const article = newerArticle();
    delete (article.fields.excerpt as { en?: string }).en;

    const [newer] = mapArticles(contentfulResponse({ items: [article] }), LOCALES);

    expect(newer.versions.en).toBeUndefined();
    expect(newer.versions.it).toBeDefined();
  });

  it('rejects a response that is not an entry collection', () => {
    expect(() => mapArticles({ items: 'nope' }, LOCALES)).toThrow(ArticleValidationError);
    expect(() => mapArticles(null, LOCALES)).toThrow(ArticleValidationError);
  });

  it('rejects an article without the default language or a valid date', () => {
    const noItalian = olderArticle();
    noItalian.fields.title = { en: 'Only English' } as never;
    const badDate = olderArticle();
    badDate.fields.publishDate = { it: 'yesterday' };

    expect(() => mapArticles(contentfulResponse({ items: [noItalian] }), LOCALES)).toThrow(
      /default language/,
    );
    expect(() => mapArticles(contentfulResponse({ items: [badDate] }), LOCALES)).toThrow(/date/);
  });

  it('accepts one slug shared by both languages of the same article', () => {
    const shared = newerArticle();
    shared.fields.slug = { it: 'signals', en: 'signals' };

    const [article] = mapArticles(contentfulResponse({ items: [shared] }), LOCALES);
    expect(article.versions.it.slug).toBe('signals');
    expect(article.versions.en?.slug).toBe('signals');
  });

  it('rejects slugs that are not url-safe or used twice, across both languages', () => {
    const unsafe = olderArticle();
    unsafe.fields.slug = { it: 'Primo Articolo' };
    const clash = newerArticle();
    clash.fields.slug = { it: 'primo-articolo', en: 'signals-in-practice' };

    expect(() => mapArticles(contentfulResponse({ items: [unsafe] }), LOCALES)).toThrow(/slug/);
    expect(() =>
      mapArticles(contentfulResponse({ items: [olderArticle(), clash] }), LOCALES),
    ).toThrow(/primo-articolo/);
  });
});

describe('mapRichText', () => {
  it('keeps allowed nodes and marks', () => {
    const blocks = mapRichText(
      document(
        { nodeType: 'heading-2', data: {}, content: [text('Title')] },
        { nodeType: 'paragraph', data: {}, content: [text('bold', ['bold', 'underline'])] },
        { nodeType: 'hr', data: {}, content: [] },
      ),
      'it',
      NO_ASSETS,
    );

    expect(blocks).toEqual([
      { kind: 'heading', level: 2, inlines: [{ kind: 'text', text: 'Title' }] },
      { kind: 'paragraph', inlines: [{ kind: 'text', text: 'bold', bold: true }] },
      { kind: 'rule' },
    ]);
  });

  it('drops node types outside the allow-list', () => {
    const blocks = mapRichText(
      document(
        { nodeType: 'heading-1', data: {}, content: [text('H1')] },
        { nodeType: 'embedded-entry-block', data: { target: {} }, content: [] },
        { nodeType: 'table', data: {}, content: [] },
      ),
      'it',
      NO_ASSETS,
    );

    expect(blocks).toEqual([]);
  });

  it('keeps http, https and mailto links, and turns others into plain text', () => {
    const link = (uri: string) => ({
      nodeType: 'hyperlink',
      data: { uri },
      content: [text(uri)],
    });
    const [paragraph] = mapRichText(
      document({
        nodeType: 'paragraph',
        data: {},
        content: [link('https://angular.dev'), link('mailto:a@b.it'), link('javascript:alert(1)')],
      }),
      'it',
      NO_ASSETS,
    );

    expect(paragraph).toEqual({
      kind: 'paragraph',
      inlines: [
        {
          kind: 'link',
          href: 'https://angular.dev',
          spans: [{ kind: 'text', text: 'https://angular.dev' }],
        },
        { kind: 'link', href: 'mailto:a@b.it', spans: [{ kind: 'text', text: 'mailto:a@b.it' }] },
        { kind: 'text', text: 'javascript:alert(1)' },
      ],
    });
  });

  it('maps lists, quotes and embedded images with alt text in the language', () => {
    const assets = new Map([['cover-1', coverAsset()]]);
    const blocks = mapRichText(
      document(
        {
          nodeType: 'unordered-list',
          data: {},
          content: [
            {
              nodeType: 'list-item',
              data: {},
              content: [{ nodeType: 'paragraph', data: {}, content: [text('item')] }],
            },
          ],
        },
        {
          nodeType: 'blockquote',
          data: {},
          content: [{ nodeType: 'paragraph', data: {}, content: [text('quote')] }],
        },
        {
          nodeType: 'embedded-asset-block',
          data: { target: { sys: { type: 'Link', linkType: 'Asset', id: 'cover-1' } } },
          content: [],
        },
        {
          nodeType: 'embedded-asset-block',
          data: { target: { sys: { type: 'Link', linkType: 'Asset', id: 'missing' } } },
          content: [],
        },
      ),
      'en',
      assets,
    );

    expect(blocks).toEqual([
      {
        kind: 'list',
        ordered: false,
        items: [[{ kind: 'paragraph', inlines: [{ kind: 'text', text: 'item' }] }]],
      },
      {
        kind: 'quote',
        blocks: [{ kind: 'paragraph', inlines: [{ kind: 'text', text: 'quote' }] }],
      },
      {
        kind: 'image',
        src: 'https://images.ctfassets.net/space/cover-1/hash/chart.png',
        alt: 'Release chart',
        width: 1600,
        height: 900,
      },
    ]);
  });
});
