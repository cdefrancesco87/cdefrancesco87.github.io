// Verifies that the local server answers like GitHub Pages: files as-is,
// folders through their index.html, and unknown paths with 404.html and 404.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { copyFileSync, mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { after, before, describe, it } from 'node:test';
import { startPagesServer } from './serve-pages.mjs';

const root = mkdtempSync(join(tmpdir(), 'pages-'));
writeFileSync(join(root, 'index.html'), 'home');
writeFileSync(join(root, '404.html'), 'not found page');
mkdirSync(join(root, 'mfe-about'));
writeFileSync(join(root, 'mfe-about', 'remoteEntry.json'), '{}');
mkdirSync(join(root, 'about'));
writeFileSync(join(root, 'about', 'index.html'), 'about');

/** @type {import('node:http').Server} */
let server;
let base = '';

before(async () => {
  server = await startPagesServer(root, 0);
  const address = server.address();
  assert.ok(address && typeof address === 'object');
  base = `http://127.0.0.1:${address.port}`;
});
after(() => server.close());

describe('serve-pages', () => {
  it('serves the root index with status 200', async () => {
    const response = await fetch(`${base}/`);
    assert.equal(response.status, 200);
    assert.equal(await response.text(), 'home');
  });

  it('serves files with their content type', async () => {
    const response = await fetch(`${base}/mfe-about/remoteEntry.json`);
    assert.equal(response.status, 200);
    assert.match(response.headers.get('content-type') ?? '', /application\/json/);
  });

  it('redirects a folder without trailing slash, like GitHub Pages', async () => {
    const response = await fetch(`${base}/about`, { redirect: 'manual' });
    assert.equal(response.status, 301);
    assert.equal(response.headers.get('location'), '/about/');
  });

  it('answers unknown paths with 404.html and status 404', async () => {
    const response = await fetch(`${base}/about/deep/link`);
    assert.equal(response.status, 404);
    assert.equal(await response.text(), 'not found page');
  });

  it('never serves files outside the root', async () => {
    const response = await fetch(`${base}/..%2f..%2fetc%2fpasswd`);
    assert.equal(response.status, 404);
  });
});

describe('serve-pages command line', () => {
  it('starts when its own path contains a space', { timeout: 5000 }, async () => {
    const folder = mkdtempSync(join(tmpdir(), 'with space-'));
    const script = join(folder, 'serve-pages.mjs');
    copyFileSync(fileURLToPath(new URL('serve-pages.mjs', import.meta.url)), script);

    const child = spawn(process.execPath, [script, root, '0']);
    try {
      const firstLine = await new Promise((done) => child.stdout.once('data', done));
      assert.match(String(firstLine), /^Serving /);
    } finally {
      child.kill();
    }
  });
});
