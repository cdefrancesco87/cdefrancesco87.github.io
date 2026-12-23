/**
 * A Content Delivery API response for `content_type=article&locale=*&include=1`,
 * used by tests of the mapping and of the snapshot script. Shaped like the
 * real API: every field holds one value per locale.
 */
export function contentfulResponse(overrides: { items?: unknown[]; assets?: unknown[] } = {}) {
  return {
    sys: { type: 'Array' },
    total: 2,
    skip: 0,
    limit: 5,
    items: overrides.items ?? [olderArticle(), newerArticle()],
    includes: { Asset: overrides.assets ?? [coverAsset(), figureAsset()] },
  };
}

export function coverAsset() {
  return {
    sys: { id: 'cover-1', type: 'Asset' },
    fields: {
      title: { it: 'Grafico' },
      description: { it: 'Grafico dei rilasci', en: 'Release chart' },
      file: {
        it: {
          url: '//images.ctfassets.net/space/cover-1/hash/chart.png',
          contentType: 'image/png',
          details: { image: { width: 1600, height: 900 } },
        },
      },
    },
  };
}

/** An image embedded in the English body of {@link newerArticle}. */
export function figureAsset() {
  return {
    sys: { id: 'figure-1', type: 'Asset' },
    fields: {
      title: { it: 'Schema' },
      file: {
        it: {
          url: '//images.ctfassets.net/space/figure-1/hash/diagram.jpg',
          contentType: 'image/jpeg',
          details: { image: { width: 800, height: 600 } },
        },
      },
    },
  };
}

function paragraph(text: string) {
  return {
    nodeType: 'paragraph',
    data: {},
    content: [{ nodeType: 'text', value: text, marks: [], data: {} }],
  };
}

export function document(...content: unknown[]) {
  return { nodeType: 'document', data: {}, content };
}

/** Published in both languages, with a cover. */
export function newerArticle() {
  return {
    sys: { id: 'entry-2', type: 'Entry', contentType: { sys: { id: 'article' } } },
    fields: {
      title: { it: 'Segnali in pratica', en: 'Signals in practice' },
      slug: { it: 'segnali-in-pratica', en: 'signals-in-practice' },
      excerpt: { it: 'Come usare i segnali.', en: 'How to use signals.' },
      body: {
        it: document(paragraph('Testo italiano.')),
        en: document(paragraph('English text.'), {
          nodeType: 'embedded-asset-block',
          data: { target: { sys: { type: 'Link', linkType: 'Asset', id: 'figure-1' } } },
          content: [],
        }),
      },
      cover: { it: { sys: { type: 'Link', linkType: 'Asset', id: 'cover-1' } } },
      tags: { it: ['angular', 'signals'] },
      publishDate: { it: '2026-12-10' },
    },
  };
}

/** Italian only, no cover, no tags. */
export function olderArticle() {
  return {
    sys: { id: 'entry-1', type: 'Entry', contentType: { sys: { id: 'article' } } },
    fields: {
      title: { it: 'Primo articolo' },
      slug: { it: 'primo-articolo' },
      excerpt: { it: 'Un articolo solo in italiano.' },
      body: { it: document(paragraph('Solo italiano.')) },
      publishDate: { it: '2026-11-02' },
    },
  };
}
