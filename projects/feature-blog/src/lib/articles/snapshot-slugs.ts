import { loadSnapshotFile } from './snapshot-article-source';
import { parseSnapshot } from './snapshot';

/**
 * Slugs, in every language, of the articles in the snapshot deployed with the
 * site: the article pages prerendered at build time.
 */
export async function snapshotArticleSlugs(
  load: () => Promise<unknown> = loadSnapshotFile,
): Promise<string[]> {
  const snapshot = parseSnapshot(await load());
  return (snapshot?.articles ?? []).flatMap((article) => [
    ...new Set(Object.values(article.versions).map((version) => version.slug)),
  ]);
}
