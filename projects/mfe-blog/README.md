# mfe-blog

Remote application for `/blog` (list) and `/blog/:slug` (article). Exposes only its routes
(`./routes`) and also runs standalone on port 4203. Design: ADR 0006.

- `src/app/articles/`: the article model, Contentful mapping and validation (shared with
  `tools/refresh-blog-snapshot.mjs`), the `ArticleSource` interface and the snapshot source.
- `snapshot/articles.json` and `snapshot/images/` (covers and body images): the snapshot deployed with the site, written
  only by the refresh script. Do not edit by hand.
- An article opens in its slug's language; switching language moves to the translated slug,
  or labels the article "only available in Italian". An unknown slug shows "not found".

Refresh the snapshot locally (read-only delivery token):

```sh
CONTENTFUL_SPACE_ID=… CONTENTFUL_DELIVERY_TOKEN=… node tools/refresh-blog-snapshot.mjs
```
