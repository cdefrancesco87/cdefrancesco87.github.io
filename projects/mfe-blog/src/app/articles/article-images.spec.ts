import type { RichTextBlock } from '@portfolio/ui';
import type { Article } from './article';
import { articleImageUrls, withImageUrls } from './article-images';

const image = (src: string): RichTextBlock => ({ kind: 'image', src, alt: 'a' });
const article: Article = {
  id: 'a',
  publishDate: '2026-12-10',
  tags: [],
  cover: { url: 'https://cdn/cover.jpg', alt: {} },
  versions: {
    it: {
      slug: 'a',
      title: 'A',
      excerpt: 'E',
      body: [
        image('https://cdn/one.png'),
        { kind: 'quote', blocks: [image('https://cdn/two.png')] },
        { kind: 'list', ordered: false, items: [[image('https://cdn/one.png')]] },
      ],
    },
    en: { slug: 'b', title: 'B', excerpt: 'E', body: [image('https://cdn/three.png')] },
  },
};

describe('article images', () => {
  it('lists every image url once: cover first, then body images in every language', () => {
    expect(articleImageUrls(article)).toEqual([
      'https://cdn/cover.jpg',
      'https://cdn/one.png',
      'https://cdn/two.png',
      'https://cdn/three.png',
    ]);
  });

  it('rewrites the cover and every body image, however deeply nested', () => {
    const rewritten = withImageUrls(article, (url) => url.replace('https://cdn/', 'local/'));

    expect(articleImageUrls(rewritten)).toEqual([
      'local/cover.jpg',
      'local/one.png',
      'local/two.png',
      'local/three.png',
    ]);
    expect(rewritten.versions.it.title).toBe('A');
  });
});
