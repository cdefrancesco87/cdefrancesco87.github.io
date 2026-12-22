// Assembles the GitHub Pages artifact from the built applications:
//   dist/site/            shell (root of the site)
//   dist/site/<remote>/   each remote, matching federation.manifest.json
//   dist/site/404.html    copy of the shell, so unknown paths still start the app
//   dist/site/<route>/index.html  copy of the shell for each static route, so
//                         deep links and refresh answer 200 instead of 404
//   dist/site/.nojekyll   serve files as they are, including _underscored ones
// Usage: node tools/assemble-site.mjs
import { access, cp, mkdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

/** Remotes deployed with the site; folder names match the manifest paths. */
export const REMOTES = ['mfe-about'];

/** Top-level routes that get a static entry point (parameterised ones are skipped). */
export const STATIC_ROUTES = ['about'];

/**
 * @param {{ dist: string, output: string, remotes: string[], routes: string[] }} options
 */
export async function assembleSite({ dist, output, remotes, routes }) {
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

  const shellIndex = join(shell, 'index.html');
  await cp(shellIndex, join(output, '404.html'));
  for (const route of routes.filter((path) => !path.includes(':'))) {
    await mkdir(join(output, route), { recursive: true });
    await cp(shellIndex, join(output, route, 'index.html'));
  }
  await writeFile(join(output, '.nojekyll'), '');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await assembleSite({
    dist: 'dist',
    output: 'dist/site',
    remotes: REMOTES,
    routes: STATIC_ROUTES,
  });
  console.log('Site assembled in dist/site');
}
