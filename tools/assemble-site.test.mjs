// Verifies the GitHub Pages artifact layout produced by assemble-site.mjs.
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { assembleSite, loadContent, withDescription, withHead } from './assemble-site.mjs';

const page = (title) =>
  `<html><head><title>${title}</title><meta name="description" content="Portfolio" /></head></html>`;

// The prerendered build: one page per static route, plus the page that only
// starts the app in the browser.
function fakeDist() {
  const dist = mkdtempSync(join(tmpdir(), 'dist-'));
  const browser = join(dist, 'app', 'browser');
  mkdirSync(join(browser, 'about'), { recursive: true });
  writeFileSync(join(browser, 'index.html'), page('Ada Lovelace'));
  writeFileSync(join(browser, 'about', 'index.html'), page('About · Ada Lovelace'));
  writeFileSync(join(browser, 'index.csr.html'), page('Portfolio'));
  writeFileSync(join(browser, 'main.js'), 'app');
  return dist;
}

const options = (dist) => ({
  app: join(dist, 'app', 'browser'),
  output: join(dist, 'site'),
  head: { title: 'Ada Lovelace', description: 'Engineer & "analyst" <maths>' },
});

const DESCRIPTION =
  '<meta name="description" content="Engineer &amp; &quot;analyst&quot; &lt;maths&gt;" />';
const read = (dist, ...path) => readFileSync(join(dist, 'site', ...path), 'utf8');

describe('assembleSite', () => {
  it('puts the built app at the root of the site', async () => {
    const dist = fakeDist();
    await assembleSite(options(dist));

    assert.equal(read(dist, 'main.js'), 'app');
  });

  it('keeps the title of every prerendered page and writes the site description', async () => {
    const dist = fakeDist();
    await assembleSite(options(dist));

    assert.equal(
      read(dist, 'about', 'index.html'),
      `<html><head><title>About · Ada Lovelace</title>${DESCRIPTION}</head></html>`,
    );
    assert.equal(
      read(dist, 'index.html'),
      `<html><head><title>Ada Lovelace</title>${DESCRIPTION}</head></html>`,
    );
  });

  // Unknown paths get 404.html: it must start the app, never show another page.
  it('serves the page that only starts the app as 404.html, with the site title', async () => {
    const dist = fakeDist();
    await assembleSite(options(dist));

    assert.equal(
      read(dist, '404.html'),
      `<html><head><title>Ada Lovelace</title>${DESCRIPTION}</head></html>`,
    );
    assert.equal(existsSync(join(dist, 'site', 'index.csr.html')), false);
  });

  it('adds .nojekyll', async () => {
    const dist = fakeDist();
    await assembleSite(options(dist));

    assert.ok(existsSync(join(dist, 'site', '.nojekyll')));
  });

  it('replaces a previous artifact entirely', async () => {
    const dist = fakeDist();
    mkdirSync(join(dist, 'site'), { recursive: true });
    writeFileSync(join(dist, 'site', 'stale.js'), 'old');

    await assembleSite(options(dist));

    assert.equal(existsSync(join(dist, 'site', 'stale.js')), false);
  });

  it('fails when the app was not built', async () => {
    const dist = fakeDist();
    await assert.rejects(
      assembleSite({ ...options(dist), app: join(dist, 'missing', 'browser') }),
      /missing/,
    );
  });

  it('fails when the app was built without prerendering', async () => {
    const dist = fakeDist();
    rmSync(join(dist, 'app', 'browser', 'index.csr.html'));

    await assert.rejects(assembleSite(options(dist)), /index\.csr\.html/);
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

describe('withDescription', () => {
  it('fails loudly when the page has no description to replace', () => {
    assert.throws(() => withDescription('<title>x</title>', 'B'), /description/);
  });
});

describe('loadContent', () => {
  it('loads the typed content, aliases resolved, on any Node 22', async () => {
    const { PERSON, PROJECT_SLUGS } = await loadContent();
    assert.equal(typeof PERSON.givenName, 'string');
    assert.ok(PROJECT_SLUGS.length > 0);
  });
});
