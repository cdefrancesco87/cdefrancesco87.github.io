// Refreshes the blog snapshot deployed with the site: the latest articles
// (up to SNAPSHOT_SIZE), complete in every language, plus every image they show
// (covers and body images), so the fallback works without Contentful.
// Reuses the site's own mapping and validation (contentful-mapping.ts).
//
// Usage (CI or local), with the read-only Content Delivery API token:
//   CONTENTFUL_SPACE_ID=… CONTENTFUL_DELIVERY_TOKEN=… node tools/refresh-blog-snapshot.mjs [--allow-empty]
// CONTENTFUL_ENVIRONMENT defaults to "master".
import { mkdir, readFile, readdir, rename, rm, writeFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { importTypeScript } from './import-typescript.mjs';

const ARTICLES = new URL('../projects/feature-blog/src/lib/articles/', import.meta.url);
const { mapArticles } = await importTypeScript(new URL('contentful-mapping.ts', ARTICLES));
const { SNAPSHOT_SIZE, ARTICLE_CONTENT_TYPE } = await importTypeScript(
  new URL('contentful-config.ts', ARTICLES),
);
const { SNAPSHOT_IMAGES_PATH } = await importTypeScript(new URL('snapshot.ts', ARTICLES));
const { articleImageUrls, withImageUrls } = await importTypeScript(
  new URL('article-images.ts', ARTICLES),
);

export const SNAPSHOT_FOLDER = 'projects/feature-blog/snapshot';
/** Images are saved at this width at most (Images API `w`); enough for the article page. */
const IMAGE_WIDTH = 1200;
const IMAGE_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif', '.avif', '.svg']);
/** Vector images the Images API does not resize: downloaded as they are. */
const NOT_RESIZED = new Set(['.svg']);

/** The Content Delivery API request for the latest articles in every locale. */
export function snapshotRequestUrl({ spaceId, environment }) {
  const url = new URL(
    `https://cdn.contentful.com/spaces/${encodeURIComponent(spaceId)}/environments/${encodeURIComponent(environment)}/entries`,
  );
  url.searchParams.set('content_type', ARTICLE_CONTENT_TYPE);
  url.searchParams.set('locale', '*');
  url.searchParams.set('order', '-fields.publishDate');
  url.searchParams.set('limit', String(SNAPSHOT_SIZE));
  url.searchParams.set('include', '1');
  return url.href;
}

async function fetchArticles({ fetch, spaceId, environment, token }) {
  const response = await fetch(snapshotRequestUrl({ spaceId, environment }), {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) throw new Error(`Contentful answered ${response.status}`);
  return mapArticles(await response.json()).slice(0, SNAPSHOT_SIZE);
}

async function previousCount(folder) {
  try {
    const previous = JSON.parse(await readFile(join(folder, 'articles.json'), 'utf8'));
    return Array.isArray(previous.articles) ? previous.articles.length : 0;
  } catch {
    return 0;
  }
}

/** Downloads one image as `file`, at IMAGE_WIDTH at most unless it is a vector image. */
async function downloadImage(fetch, url, file) {
  const response = await fetch(NOT_RESIZED.has(extname(file)) ? url : `${url}?w=${IMAGE_WIDTH}`);
  if (!response.ok) throw new Error(`Image ${url} answered ${response.status}`);
  return { file, bytes: Buffer.from(await response.arrayBuffer()) };
}

/** Downloads every image of an article; returns the files and the article pointing to them. */
async function saveImages(fetch, article) {
  const local = new Map();
  const files = [];
  for (const [index, url] of articleImageUrls(article).entries()) {
    const extension = extname(new URL(url).pathname).toLowerCase();
    const file = `${article.id}-${index + 1}${IMAGE_EXTENSIONS.has(extension) ? extension : '.jpg'}`;
    files.push(await downloadImage(fetch, url, file));
    local.set(url, `${SNAPSHOT_IMAGES_PATH}/${file}`);
  }
  return { files, article: withImageUrls(article, (url) => local.get(url) ?? url) };
}

/**
 * Fetches, maps and validates everything first; only then writes the
 * snapshot, replacing the previous one and its unused images. Nothing is
 * written if any step fails. Zero articles where there were some is refused
 * unless `allowEmpty`.
 */
export async function refreshSnapshot({
  folder,
  fetch,
  spaceId,
  environment,
  token,
  now,
  allowEmpty = false,
}) {
  const articles = await fetchArticles({ fetch, spaceId, environment, token });
  if (articles.length === 0 && !allowEmpty && (await previousCount(folder)) > 0) {
    throw new Error(
      'Contentful returned zero articles; keeping the previous snapshot (use --allow-empty)',
    );
  }
  const images = [];
  const saved = [];
  for (const article of articles) {
    const result = await saveImages(fetch, article);
    images.push(...result.files);
    saved.push(result.article);
  }
  await writeSnapshot(folder, { savedAt: now().toISOString(), articles: saved }, images);
  return saved.length;
}

async function writeSnapshot(folder, snapshot, images) {
  const imagesFolder = join(folder, 'images');
  await mkdir(imagesFolder, { recursive: true });
  for (const { file, bytes } of images) await writeFile(join(imagesFolder, file), bytes);
  const target = join(folder, 'articles.json');
  await writeFile(`${target}.tmp`, `${JSON.stringify(snapshot, null, 2)}\n`);
  await rename(`${target}.tmp`, target);
  const used = new Set(images.map(({ file }) => file));
  for (const file of await readdir(imagesFolder)) {
    if (!used.has(file) && file !== '.gitkeep') await rm(join(imagesFolder, file));
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { CONTENTFUL_SPACE_ID, CONTENTFUL_DELIVERY_TOKEN, CONTENTFUL_ENVIRONMENT } = process.env;
  if (!CONTENTFUL_SPACE_ID || !CONTENTFUL_DELIVERY_TOKEN) {
    console.error('Set CONTENTFUL_SPACE_ID and CONTENTFUL_DELIVERY_TOKEN.');
    process.exit(1);
  }
  const count = await refreshSnapshot({
    folder: SNAPSHOT_FOLDER,
    fetch: globalThis.fetch,
    spaceId: CONTENTFUL_SPACE_ID,
    environment: CONTENTFUL_ENVIRONMENT ?? 'master',
    token: CONTENTFUL_DELIVERY_TOKEN,
    now: () => new Date(),
    allowEmpty: process.argv.includes('--allow-empty'),
  });
  console.log(`Snapshot refreshed with ${count} article(s) in ${SNAPSHOT_FOLDER}`);
}
