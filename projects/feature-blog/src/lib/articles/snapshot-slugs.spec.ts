import { snapshotArticleSlugs } from './snapshot-slugs';

const version = (slug: string) => ({ slug, title: slug, excerpt: 'E', body: [] });

describe('snapshotArticleSlugs', () => {
  it('lists the slug of every saved article in every language', async () => {
    const slugs = await snapshotArticleSlugs(() =>
      Promise.resolve({
        savedAt: '2026-12-20T08:00:00Z',
        articles: [
          {
            id: 'a',
            publishDate: '2026-12-10',
            tags: [],
            versions: { it: version('segnali'), en: version('signals') },
          },
          { id: 'b', publishDate: '2026-11-02', tags: [], versions: { it: version('solo') } },
        ],
      }),
    );

    expect(slugs).toEqual(['segnali', 'signals', 'solo']);
  });

  it('lists a slug shared by both languages of an article once', async () => {
    const slugs = await snapshotArticleSlugs(() =>
      Promise.resolve({
        savedAt: '2026-12-20T08:00:00Z',
        articles: [
          {
            id: 'a',
            publishDate: '2026-12-10',
            tags: [],
            versions: { it: version('signals'), en: version('signals') },
          },
        ],
      }),
    );

    expect(slugs).toEqual(['signals']);
  });

  it('lists nothing when the snapshot is not usable', async () => {
    expect(await snapshotArticleSlugs(() => Promise.resolve({ nope: true }))).toEqual([]);
  });
});
