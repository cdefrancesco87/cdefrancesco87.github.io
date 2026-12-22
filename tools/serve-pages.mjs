// Serves a built site the way GitHub Pages does, so e2e tests run against the
// same behaviour as production: files as-is, folders through index.html, and
// any unknown path answered by 404.html with status 404.
// Usage: node tools/serve-pages.mjs <folder> [port]
import { readFile, stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';

const CONTENT_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
};

/** @param {string} path */
async function isFile(path) {
  return (await stat(path).catch(() => null))?.isFile() ?? false;
}

/**
 * Maps a URL path to a file inside root, or null when there is none.
 * @param {string} root @param {string} urlPath
 */
async function findFile(root, urlPath) {
  const decoded = decodeURIComponent(urlPath);
  const candidate = resolve(root, `.${decoded}`);
  if (candidate !== root && !candidate.startsWith(root + sep)) return null;
  if (await isFile(candidate)) return candidate;
  const index = join(candidate, 'index.html');
  return (await isFile(index)) ? index : null;
}

/**
 * @param {string} folder
 * @param {number} port 0 picks a free port
 * @returns {Promise<import('node:http').Server>}
 */
export function startPagesServer(folder, port) {
  const root = resolve(folder);
  const server = createServer((request, response) => {
    const urlPath = new URL(request.url ?? '/', 'http://localhost').pathname;
    findFile(root, urlPath)
      .catch(() => null)
      .then(async (file) => {
        const status = file ? 200 : 404;
        const path = file ?? join(root, '404.html');
        const body = await readFile(path).catch(() => Buffer.from('Not Found'));
        const type = CONTENT_TYPES[/** @type {keyof typeof CONTENT_TYPES} */ (extname(path))];
        response.writeHead(status, { 'content-type': type ?? 'application/octet-stream' });
        response.end(body);
      });
  });
  return new Promise((done) => server.listen(port, '127.0.0.1', () => done(server)));
}

// pathToFileURL percent-encodes like import.meta.url does (spaces, accents).
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [folder = 'dist/site', port = '4300'] = process.argv.slice(2);
  const server = await startPagesServer(folder, Number(port));
  console.log(`Serving ${folder} on http://127.0.0.1:${port}`);
  process.on('SIGTERM', () => server.close());
}
