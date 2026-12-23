// Assembles the GitHub Pages artifact from the prerendered application:
//   dist/site/                     the app, with one prerendered index.html per
//                                  static route (written by the Angular build)
//   dist/site/404.html             the page that only starts the app in the
//                                  browser (index.csr.html), for unknown paths
//   dist/site/.nojekyll            serve files as they are, including _underscored ones
// The site description in every page, and the title of 404.html, come from
// PERSON (content/person.ts), so the name is never hard-coded in HTML.
// Usage: node tools/assemble-site.mjs
import { access, cp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { importTypeScript } from './import-typescript.mjs';

/** @param {string} text */
function escapeHtml(text) {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

/**
 * Replaces the first match of `pattern` in `html`; throws when there is none,
 * so a changed template never ships the placeholder silently.
 * @param {string} html @param {RegExp} pattern @param {(match: string) => string} replace
 * @param {string} what
 */
function replaceRequired(html, pattern, replace, what) {
  if (!pattern.test(html)) throw new Error(`Entry page has no ${what} to replace`);
  return html.replace(pattern, replace);
}

/**
 * Sets the description meta tag of an HTML page.
 * @param {string} html @param {string} description
 */
export function withDescription(html, description) {
  return replaceRequired(
    html,
    /<meta\b[^>]*\bname="description"[^>]*>/,
    (tag) => tag.replace(/content="[^"]*"/, `content="${escapeHtml(description)}"`),
    'description meta tag',
  );
}

/**
 * Sets <title> and the description meta tag of an HTML page.
 * @param {string} html
 * @param {{ title: string, description: string }} head
 */
export function withHead(html, head) {
  const titled = replaceRequired(
    html,
    /<title>[^<]*<\/title>/,
    () => `<title>${escapeHtml(head.title)}</title>`,
    'title',
  );
  return withDescription(titled, head.description);
}

/** Loads the site content (content/index.ts) with the workspace's own types and aliases. */
export function loadContent() {
  return importTypeScript(new URL('../content/index.ts', import.meta.url));
}

/** Paths of every .html file under `dir`. @param {string} dir */
async function htmlFiles(dir) {
  const entries = await readdir(dir, { recursive: true });
  return entries.filter((path) => path.endsWith('.html')).map((path) => join(dir, path));
}

/** @param {string} path @param {string} what */
async function required(path, what) {
  await access(path).catch(() => {
    throw new Error(`${what}: ${path} is missing`);
  });
}

/**
 * @param {{ app: string, output: string, head: { title: string, description: string } }} options
 */
export async function assembleSite({ app, output, head }) {
  await required(join(app, 'index.html'), 'The app is not built');
  const clientOnlyPage = join(app, 'index.csr.html');
  await required(clientOnlyPage, 'The app was not prerendered');

  await rm(output, { recursive: true, force: true });
  await cp(app, output, { recursive: true });
  await rm(join(output, 'index.csr.html'));

  for (const file of await htmlFiles(output)) {
    await writeFile(file, withDescription(await readFile(file, 'utf8'), head.description));
  }
  await writeFile(join(output, '404.html'), withHead(await readFile(clientOnlyPage, 'utf8'), head));
  await writeFile(join(output, '.nojekyll'), '');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { PERSON } = await loadContent();
  const name = `${PERSON.givenName} ${PERSON.familyName}`;
  const head = { title: name, description: `${name}: ${PERSON.role.it}.` };
  await assembleSite({ app: 'dist/app/browser', output: 'dist/site', head });
  console.log('Site assembled in dist/site');
}
