// Assembles the GitHub Pages artifact from the built applications:
//   dist/site/            shell (root of the site)
//   dist/site/<remote>/   each remote, matching federation.manifest.json
//   dist/site/404.html    copy of the shell, so unknown paths still start the app
//   dist/site/<route>/index.html  copy of the shell for each static route, so
//                         deep links and refresh answer 200 instead of 404
//   dist/site/.nojekyll   serve files as they are, including _underscored ones
// The site title and description in every entry page come from PERSON
// (content/person.ts), so the name is never hard-coded in HTML.
// Usage: node tools/assemble-site.mjs
import { access, cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

/** Remotes deployed with the site; folder names match the manifest paths. */
export const REMOTES = ['mfe-about'];

/** Top-level routes that get a static entry point (parameterised ones are skipped). */
export const STATIC_ROUTES = ['about'];

/** @param {string} text */
function escapeHtml(text) {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

/**
 * Sets <title> and the description meta tag of an HTML page.
 * @param {string} html
 * @param {{ title: string, description: string }} head
 */
export function withHead(html, head) {
  return html
    .replace(/<title>[^<]*<\/title>/, `<title>${escapeHtml(head.title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*(")/, `$1${escapeHtml(head.description)}$2`);
}

/**
 * @param {{
 *   dist: string, output: string, remotes: string[], routes: string[],
 *   head: { title: string, description: string }
 * }} options
 */
export async function assembleSite({ dist, output, remotes, routes, head }) {
  const shell = join(dist, 'shell', 'browser');
  for (const remote of remotes) {
    await access(join(dist, remote, 'browser')).catch(() => {
      throw new Error(
        `Remote "${remote}" is not built: ${join(dist, remote, 'browser')} is missing`,
      );
    });
  }

  await rm(output, { recursive: true, force: true });
  await cp(shell, output, { recursive: true });
  for (const remote of remotes) {
    await cp(join(dist, remote, 'browser'), join(output, remote), { recursive: true });
  }

  const entryPage = withHead(await readFile(join(shell, 'index.html'), 'utf8'), head);
  await writeFile(join(output, 'index.html'), entryPage);
  await writeFile(join(output, '404.html'), entryPage);
  for (const route of routes.filter((path) => !path.includes(':'))) {
    await mkdir(join(output, route), { recursive: true });
    await writeFile(join(output, route, 'index.html'), entryPage);
  }
  await writeFile(join(output, '.nojekyll'), '');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { PERSON } = await import('../content/person.ts');
  const name = `${PERSON.givenName} ${PERSON.familyName}`;
  const head = { title: name, description: `${name}: ${PERSON.role.it}.` };
  await assembleSite({
    dist: 'dist',
    output: 'dist/site',
    remotes: REMOTES,
    routes: STATIC_ROUTES,
    head,
  });
  console.log('Site assembled in dist/site');
}
