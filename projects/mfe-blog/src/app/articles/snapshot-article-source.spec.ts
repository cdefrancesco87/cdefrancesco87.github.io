import { TestBed } from '@angular/core/testing';
import { REMOTE_BASE_URL, SNAPSHOT_LOADER, SnapshotArticleSource } from './snapshot-article-source';

const article = (cover?: string) => ({
  id: 'a',
  publishDate: '2026-12-10',
  tags: [],
  ...(cover ? { cover: { url: cover, alt: { it: 'x' } } } : {}),
  versions: { it: { slug: 'a', title: 'A', excerpt: 'E', body: [] } },
});

function source(snapshot: unknown) {
  TestBed.configureTestingModule({
    providers: [
      { provide: SNAPSHOT_LOADER, useValue: () => Promise.resolve(snapshot) },
      { provide: REMOTE_BASE_URL, useValue: 'https://site.test/mfe-blog/' },
    ],
  });
  return TestBed.inject(SnapshotArticleSource);
}

describe('SnapshotArticleSource', () => {
  it('returns the saved articles, marked as snapshot with their date', async () => {
    const collection = await source({
      savedAt: '2026-12-20T08:00:00Z',
      articles: [article()],
    }).list();

    expect(collection.origin).toBe('snapshot');
    expect(collection.savedAt).toBe('2026-12-20T08:00:00Z');
    expect(collection.articles.map((entry) => entry.id)).toEqual(['a']);
  });

  it('resolves saved covers against the blog remote, and leaves remote covers alone', async () => {
    const local = await source({
      savedAt: null,
      articles: [article('snapshot-covers/a.jpg')],
    }).list();
    TestBed.resetTestingModule();
    const remote = await source({
      savedAt: null,
      articles: [article('https://images.ctfassets.net/a.jpg')],
    }).list();

    expect(local.articles[0]?.cover?.url).toBe('https://site.test/mfe-blog/snapshot-covers/a.jpg');
    expect(remote.articles[0]?.cover?.url).toBe('https://images.ctfassets.net/a.jpg');
  });

  it('fails when the snapshot is not usable', async () => {
    await expect(source({ articles: 'broken' }).list()).rejects.toThrow(/not usable/);
    TestBed.resetTestingModule();
    await expect(source({ savedAt: 3, articles: [] }).list()).rejects.toThrow(/not usable/);
  });

  it('loads the deployed snapshot file, which is usable', async () => {
    TestBed.configureTestingModule({});
    const collection = await TestBed.inject(SnapshotArticleSource).list();

    expect(collection.origin).toBe('snapshot');
  });
});
