// Verifies the GitHub Pages artifact layout produced by assemble-site.mjs.
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { assembleSite } from './assemble-site.mjs';

function fakeDist() {
  const dist = mkdtempSync(join(tmpdir(), 'dist-'));
  mkdirSync(join(dist, 'shell', 'browser'), { recursive: true });
  writeFileSync(join(dist, 'shell', 'browser', 'index.html'), '<html>shell</html>');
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
});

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
    assert.equal(readFileSync(join(dist, 'site', '404.html'), 'utf8'), '<html>shell</html>');
  });

  it('gives each static route its own index.html, so deep links answer 200', async () => {
    const dist = fakeDist();
    await assembleSite(options(dist));

    assert.equal(
      readFileSync(join(dist, 'site', 'about', 'index.html'), 'utf8'),
      '<html>shell</html>',
    );
    assert.equal(existsSync(join(dist, 'site', 'blog')), false, 'parameterised routes are skipped');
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
