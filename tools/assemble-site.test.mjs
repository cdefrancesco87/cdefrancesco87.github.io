// Verifies the GitHub Pages artifact layout produced by assemble-site.mjs.
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import {
  assembleSite,
  loadContent,
  snapshotArticleSlugs,
  staticRoutes,
  withHead,
} from './assemble-site.mjs';

function fakeDist() {
  const dist = mkdtempSync(join(tmpdir(), 'dist-'));
  mkdirSync(join(dist, 'shell', 'browser'), { recursive: true });
  writeFileSync(
    join(dist, 'shell', 'browser', 'index.html'),
    '<html><head><title>Portfolio</title><meta name="description" content="Portfolio" /></head></html>',
  );
  writeFileSync(join(dist, 'shell', 'browser', 'main.js'), 'shell');
  mkdirSync(join(dist, 'mfe-about', 'browser'), { recursive: true });
  writeFileSync(join(dist, 'mfe-about', 'browser', 'remoteEntry.json'), '{}');
  return dist;
}

const options = (dist) => ({
  dist,
  output: join(dist, 'site'),
  remotes: ['mfe-about'],
  routes: ['about', 'blog/:slug'],
  head: { title: 'Ada Lovelace', description: 'Engineer & "analyst" <maths>' },
});

const EXPECTED_INDEX =
  '<html><head><title>Ada Lovelace</title><meta name="description" content="Engineer &amp; &quot;analyst&quot; &lt;maths&gt;" /></head></html>';

describe('assembleSite', () => {
  it('puts the shell at the root and each remote in its own folder', async () => {
    const dist = fakeDist();
    await assembleSite(options(dist));

    assert.equal(readFileSync(join(dist, 'site', 'main.js'), 'utf8'), 'shell');
    assert.ok(existsSync(join(dist, 'site', 'mfe-about', 'remoteEntry.json')));
  });

  it('adds .nojekyll and a 404.html fallback that starts the app', async () => {
    const dist = fakeDist();
    await assembleSite(options(dist));

    assert.ok(existsSync(join(dist, 'site', '.nojekyll')));
    assert.equal(readFileSync(join(dist, 'site', '404.html'), 'utf8'), EXPECTED_INDEX);
  });

  it('gives each static route its own index.html, so deep links answer 200', async () => {
    const dist = fakeDist();
    await assembleSite(options(dist));

    assert.equal(readFileSync(join(dist, 'site', 'about', 'index.html'), 'utf8'), EXPECTED_INDEX);
    assert.equal(existsSync(join(dist, 'site', 'blog')), false, 'parameterised routes are skipped');
  });

  it('writes the site title and description, escaped, into every entry page', async () => {
    const dist = fakeDist();
    await assembleSite(options(dist));

    assert.equal(readFileSync(join(dist, 'site', 'index.html'), 'utf8'), EXPECTED_INDEX);
  });

  it('replaces a previous artifact entirely', async () => {
    const dist = fakeDist();
    mkdirSync(join(dist, 'site'), { recursive: true });
    writeFileSync(join(dist, 'site', 'stale.js'), 'old');

    await assembleSite(options(dist));

    assert.equal(existsSync(join(dist, 'site', 'stale.js')), false);
  });

  it('fails when a remote was not built', async () => {
    const dist = fakeDist();
    await assert.rejects(
      assembleSite({ ...options(dist), remotes: ['mfe-missing'] }),
      /mfe-missing/,
    );
  });
});

describe('withHead', () => {
  it('fails loudly when the page has no title or description to replace', () => {
    assert.throws(
      () => withHead('<html><head></head></html>', { title: 'A', description: 'B' }),
      /title/,
    );
    assert.throws(
      () => withHead('<title>x</title>', { title: 'A', description: 'B' }),
      /description/,
    );
  });

  it('accepts the description meta tag with any attribute order and spacing', () => {
    const html = '<title>x</title><meta\n  content="old"\n  name="description">';
    assert.equal(
      withHead(html, { title: 'A', description: 'B' }),
      '<title>A</title><meta\n  content="B"\n  name="description">',
    );
  });
});

describe('loadContent', () => {
  it('loads the typed content, aliases resolved, on any Node 22', async () => {
    const { PERSON, PROJECT_SLUGS } = await loadContent();
    assert.equal(typeof PERSON.givenName, 'string');
    assert.ok(PROJECT_SLUGS.length > 0);
  });
});

describe('snapshotArticleSlugs', () => {
  it('lists the slugs of every saved article in both languages', () => {
    const snapshot = {
      articles: [
        { versions: { it: { slug: 'ciao' }, en: { slug: 'hello' } } },
        { versions: { it: { slug: 'solo' } } },
      ],
    };
    assert.deepEqual(snapshotArticleSlugs(snapshot), ['ciao', 'hello', 'solo']);
  });
});

describe('staticRoutes', () => {
  it('gives about, projects, the blog and every known project and article its own page', () => {
    assert.deepEqual(staticRoutes({ projectSlugs: ['first'], articleSlugs: ['ciao', 'hello'] }), [
      'about',
      'projects',
      'projects/first',
      'blog',
      'blog/ciao',
      'blog/hello',
    ]);
  });
});
