import type { RichTextBlock } from '@portfolio/ui';
import type { Article, ArticleVersion } from './article';

function blockImages(blocks: readonly RichTextBlock[]): string[] {
  return blocks.flatMap((block) => {
    switch (block.kind) {
      case 'image':
        return [block.src];
      case 'quote':
        return blockImages(block.blocks);
      case 'list':
        return block.items.flatMap(blockImages);
      default:
        return [];
    }
  });
}

function rewriteBlocks(
  blocks: readonly RichTextBlock[],
  rewrite: (url: string) => string,
): RichTextBlock[] {
  return blocks.map((block) => {
    switch (block.kind) {
      case 'image':
        return { ...block, src: rewrite(block.src) };
      case 'quote':
        return { ...block, blocks: rewriteBlocks(block.blocks, rewrite) };
      case 'list':
        return { ...block, items: block.items.map((item) => rewriteBlocks(item, rewrite)) };
      default:
        return block;
    }
  });
}

function versions(article: Article): ArticleVersion[] {
  return article.versions.en ? [article.versions.it, article.versions.en] : [article.versions.it];
}

/** Every image an article shows, once each: the cover, then body images in every language. */
export function articleImageUrls(article: Article): string[] {
  const urls = [
    ...(article.cover ? [article.cover.url] : []),
    ...versions(article).flatMap((version) => blockImages(version.body)),
  ];
  return [...new Set(urls)];
}

/** The article with every image url (cover and body) passed through `rewrite`. */
export function withImageUrls(article: Article, rewrite: (url: string) => string): Article {
  const version = (entry: ArticleVersion): ArticleVersion => ({
    ...entry,
    body: rewriteBlocks(entry.body, rewrite),
  });
  return {
    ...article,
    ...(article.cover ? { cover: { ...article.cover, url: rewrite(article.cover.url) } } : {}),
    versions: article.versions.en
      ? { it: version(article.versions.it), en: version(article.versions.en) }
      : { it: version(article.versions.it) },
  };
}
