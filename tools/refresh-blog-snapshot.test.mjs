import assert from 'node:assert/strict';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { importTypeScript } from './import-typescript.mjs';
import { refreshSnapshot, snapshotRequestUrl } from './refresh-blog-snapshot.mjs';

const fixture = await importTypeScript(
  new URL('../projects/feature-blog/src/lib/articles/contentful-fixture.ts', import.meta.url),
);
const IMAGE = Buffer.from('fake image bytes');

/** A fetch stand-in: the API answers `api`, images answer `image`. */
function fakeFetch({ api = fixture.contentfulResponse(), status = 200, image = 200 } = {}) {
  const calls = [];
  const fetch = async (url, init) => {
    calls.push({ url: String(url), init });
    if (String(url).startsWith('https://cdn.contentful.com/')) {
      return new Response(JSON.stringify(api), { status });
    }
    return new Response(image === 200 ? IMAGE : 'gone', { status: image });
  };
  return { fetch, calls };
}

function folder(previous) {
  const dir = mkdtempSync(join(tmpdir(), 'snapshot-'));
  mkdirSync(join(dir, 'images'));
  if (previous) {
    writeFileSync(join(dir, 'articles.json'), JSON.stringify(previous));
    writeFileSync(join(dir, 'images', 'old-article.jpg'), 'old');
  }
  return dir;
}

const options = (dir, fetch, extra = {}) => ({
  folder: dir,
  fetch,
  spaceId: 'space',
  environment: 'master',
  token: 'delivery-token',
  now: () => new Date('2026-12-20T08:00:00Z'),
  ...extra,
});

const readSnapshot = (dir) => JSON.parse(readFileSync(join(dir, 'articles.json'), 'utf8'));

describe('refreshSnapshot', () => {
  it('asks only for the latest articles, newest first, in every locale, with the read-only token', async () => {
    const url = new URL(snapshotRequestUrl({ spaceId: 'space', environment: 'master' }));
    const { fetch, calls } = fakeFetch();
    await refreshSnapshot(options(folder(), fetch));

    assert.equal(url.pathname, '/spaces/space/environments/master/entries');
    assert.equal(url.searchParams.get('content_type'), 'article');
    assert.equal(url.searchParams.get('locale'), '*');
    assert.equal(url.searchParams.get('order'), '-fields.publishDate');
    assert.equal(url.searchParams.get('limit'), '5');
    assert.equal(calls[0].init.headers.Authorization, 'Bearer delivery-token');
  });

  it('writes the mapped articles with their date, and saves every image next to them', async () => {
    const dir = folder();
    const { fetch, calls } = fakeFetch();
    await refreshSnapshot(options(dir, fetch));

    const snapshot = readSnapshot(dir);
    assert.equal(snapshot.savedAt, '2026-12-20T08:00:00.000Z');
    assert.deepEqual(
      snapshot.articles.map((article) => article.id),
      ['entry-2', 'entry-1'],
    );
    const [newer] = snapshot.articles;
    assert.equal(newer.cover.url, 'snapshot-images/entry-2-1.png');
    assert.equal(newer.cover.alt.en, 'Release chart');
    const figure = newer.versions.en.body.find((block) => block.kind === 'image');
    assert.equal(figure.src, 'snapshot-images/entry-2-2.jpg');
    assert.deepEqual(readFileSync(join(dir, 'images', 'entry-2-1.png')), IMAGE);
    assert.deepEqual(readFileSync(join(dir, 'images', 'entry-2-2.jpg')), IMAGE);
    assert.ok(calls.some((call) => call.url.endsWith('chart.png?w=1200')));
  });

  it('keeps an svg image as .svg, downloaded as it is', async () => {
    const dir = folder();
    const cover = fixture.coverAsset();
    cover.fields.file.it.url = '//images.ctfassets.net/space/cover-1/hash/logo.svg';
    cover.fields.file.it.contentType = 'image/svg+xml';
    const api = fixture.contentfulResponse({ assets: [cover, fixture.figureAsset()] });
    const { fetch, calls } = fakeFetch({ api });
    await refreshSnapshot(options(dir, fetch));

    const [newer] = readSnapshot(dir).articles;
    assert.equal(newer.cover.url, 'snapshot-images/entry-2-1.svg');
    assert.ok(existsSync(join(dir, 'images', 'entry-2-1.svg')));
    assert.ok(
      calls.some((call) => call.url === 'https://images.ctfassets.net/space/cover-1/hash/logo.svg'),
    );
  });

  it('replaces the previous snapshot entirely, deleting images no longer used', async () => {
    const dir = folder({ savedAt: '2026-01-01T00:00:00Z', articles: [{ id: 'old-article' }] });
    await refreshSnapshot(options(dir, fakeFetch().fetch));

    assert.deepEqual(readdirSync(join(dir, 'images')).sort(), ['entry-2-1.png', 'entry-2-2.jpg']);
  });

  it('saves fewer articles when fewer exist', async () => {
    const dir = folder();
    const api = fixture.contentfulResponse({ items: [fixture.olderArticle()] });
    await refreshSnapshot(options(dir, fakeFetch({ api }).fetch));

    assert.equal(readSnapshot(dir).articles.length, 1);
  });

  it('keeps the old snapshot when nothing comes back, unless allowed explicitly', async () => {
    const previous = { savedAt: '2026-01-01T00:00:00Z', articles: [{ id: 'old-article' }] };
    const dir = folder(previous);
    const api = fixture.contentfulResponse({ items: [] });

    await assert.rejects(refreshSnapshot(options(dir, fakeFetch({ api }).fetch)), /zero articles/);
    assert.deepEqual(readSnapshot(dir), previous);

    await refreshSnapshot(options(dir, fakeFetch({ api }).fetch, { allowEmpty: true }));
    assert.deepEqual(readSnapshot(dir).articles, []);
  });

  it('writes nothing when any step fails', async () => {
    const previous = { savedAt: '2026-01-01T00:00:00Z', articles: [{ id: 'old-article' }] };
    for (const failing of [
      fakeFetch({ status: 401 }),
      fakeFetch({ image: 404 }),
      fakeFetch({ api: { items: [{ sys: {}, fields: {} }] } }),
    ]) {
      const dir = folder(previous);
      await assert.rejects(refreshSnapshot(options(dir, failing.fetch)));
      assert.deepEqual(readSnapshot(dir), previous);
      assert.ok(existsSync(join(dir, 'images', 'old-article.jpg')));
    }
  });
});
