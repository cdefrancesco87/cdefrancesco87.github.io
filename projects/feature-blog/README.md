# @portfolio/feature-blog

The blog section, mounted by the site under `/blog` (list) and `/blog/:slug` (article). Its
public API is `routes` (`src/public-api.ts`); it never imports the site or another section.
Design: ADR 0006.

- `src/lib/articles/`: the article model, Contentful mapping and validation (shared with
  `tools/refresh-blog-snapshot.mjs`), the `ArticleSource` interface and the snapshot source.
- `snapshot/articles.json` and `snapshot/images/` (covers and body images): the snapshot deployed with the site, written
  only by the refresh script. Images are served from `/snapshot-images/`. Do not edit by hand.
- An article opens in its slug's language; switching language moves to the translated slug,
  or labels the article "only available in Italian". An unknown slug shows "not found".

Refresh the snapshot locally (read-only delivery token):

```sh
CONTENTFUL_SPACE_ID=… CONTENTFUL_DELIVERY_TOKEN=… node tools/refresh-blog-snapshot.mjs
```

Test: `pnpm ng test feature-blog --watch=false`.
