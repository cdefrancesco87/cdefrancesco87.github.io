// Refreshes the blog snapshot deployed with the site: the latest articles
// (up to SNAPSHOT_SIZE), complete in every language, plus their covers.
// Reuses the site's own mapping and validation (contentful-mapping.ts).
//
// Usage (CI or local), with the read-only Content Delivery API token:
//   CONTENTFUL_SPACE_ID=… CONTENTFUL_DELIVERY_TOKEN=… node tools/refresh-blog-snapshot.mjs [--allow-empty]
// CONTENTFUL_ENVIRONMENT defaults to "master".
import { mkdir, readFile, readdir, rename, rm, writeFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { importTypeScript } from './import-typescript.mjs';

const ARTICLES = new URL('../projects/mfe-blog/src/app/articles/', import.meta.url);
const { mapArticles } = await importTypeScript(new URL('contentful-mapping.ts', ARTICLES));
const { SNAPSHOT_SIZE, ARTICLE_CONTENT_TYPE } = await importTypeScript(
  new URL('contentful-config.ts', ARTICLES),
);
const { SNAPSHOT_COVERS_PATH } = await importTypeScript(new URL('snapshot.ts', ARTICLES));

export const SNAPSHOT_FOLDER = 'projects/mfe-blog/snapshot';
/** Covers are saved at this width (Images API `w`); enough for the article page. */
const COVER_WIDTH = 1200;
const IMAGE_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif', '.avif']);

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

/** Downloads a cover; returns the file to save and the cover pointing to it. */
async function downloadCover(fetch, article) {
  const { cover } = article;
  const extension = extname(new URL(cover.url).pathname).toLowerCase();
  const file = `${article.id}${IMAGE_EXTENSIONS.has(extension) ? extension : '.jpg'}`;
  const response = await fetch(`${cover.url}?w=${COVER_WIDTH}`);
  if (!response.ok) throw new Error(`Cover of ${article.id} answered ${response.status}`);
  const scale = cover.width && cover.width > COVER_WIDTH ? COVER_WIDTH / cover.width : 1;
  return {
    file,
    bytes: Buffer.from(await response.arrayBuffer()),
    cover: {
      ...cover,
      url: `${SNAPSHOT_COVERS_PATH}/${file}`,
      ...(cover.width ? { width: Math.round(cover.width * scale) } : {}),
      ...(cover.height ? { height: Math.round(cover.height * scale) } : {}),
    },
  };
}

/**
 * Fetches, maps and validates everything first; only then writes the
 * snapshot, replacing the previous one and its unused covers. Nothing is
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
  const covers = [];
  const saved = [];
  for (const article of articles) {
    if (!article.cover) {
      saved.push(article);
      continue;
    }
    const download = await downloadCover(fetch, article);
    covers.push(download);
    saved.push({ ...article, cover: download.cover });
  }
  await writeSnapshot(folder, { savedAt: now().toISOString(), articles: saved }, covers);
  return saved.length;
}

async function writeSnapshot(folder, snapshot, covers) {
  const coversFolder = join(folder, 'covers');
  await mkdir(coversFolder, { recursive: true });
  for (const { file, bytes } of covers) await writeFile(join(coversFolder, file), bytes);
  const target = join(folder, 'articles.json');
  await writeFile(`${target}.tmp`, `${JSON.stringify(snapshot, null, 2)}\n`);
  await rename(`${target}.tmp`, target);
  const used = new Set(covers.map(({ file }) => file));
  for (const file of await readdir(coversFolder)) {
    if (!used.has(file) && file !== '.gitkeep') await rm(join(coversFolder, file));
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
