/*
 * Public API of the blog section: its routes, mounted by the site under /blog,
 * and the slugs of the saved articles, prerendered at build time.
 * Sections never import each other (see eslint.boundaries.mjs).
 */
export { routes } from './lib/blog.routes';
export { snapshotArticleSlugs } from './lib/articles/snapshot-slugs';
