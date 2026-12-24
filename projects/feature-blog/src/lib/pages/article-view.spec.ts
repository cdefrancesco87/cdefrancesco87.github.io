import type { Article } from '../articles/article';
import { findBySlug, tagLabel, versionFor } from './article-view';

const version = (slug: string) => ({ slug, title: slug, excerpt: 'e', body: [] });
const both: Article = {
  id: '1',
  publishDate: '2026-12-10',
  tags: [],
  versions: { it: version('ciao'), en: version('hello') },
};
const italianOnly: Article = { ...both, id: '2', versions: { it: version('solo') } };

describe('article view helpers', () => {
  it('picks the version in the language, or Italian as a marked fallback', () => {
    expect(versionFor(both, 'en')).toEqual({
      language: 'en',
      version: both.versions.en,
      fallback: false,
    });
    expect(versionFor(italianOnly, 'en')).toEqual({
      language: 'it',
      version: italianOnly.versions.it,
      fallback: true,
    });
  });

  it('finds an article by the slug of either language', () => {
    expect(findBySlug([italianOnly, both], 'hello')).toEqual({ article: both, language: 'en' });
    expect(findBySlug([both], 'missing')).toBeUndefined();
  });

  it("prefers the reader's language when both languages share the slug", () => {
    const shared: Article = { ...both, versions: { it: version('same'), en: version('same') } };

    expect(findBySlug([shared], 'same', 'en')).toEqual({ article: shared, language: 'en' });
    expect(findBySlug([shared], 'same', 'it')).toEqual({ article: shared, language: 'it' });
    expect(findBySlug([both], 'ciao', 'en')).toEqual({ article: both, language: 'it' });
  });

  it('names technology tags from the catalogue and keeps other tags as they are', () => {
    expect(tagLabel('tanstack-query', 'it')).toBe('TanStack Query');
    expect(tagLabel('angular', 'en')).toBe('Angular');
    expect(tagLabel('career', 'en')).toBe('career');
  });
});
