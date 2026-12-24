# Contentful

The blog reads published `article` entries through the Content Delivery API. This folder
holds the content model as code.

## One-time setup (by hand, in the Contentful web app)

1. Locales: **Italian (`it`)** as default; **English (`en`)** with _Allow empty fields for
   this locale_ on and **no fallback**, so an Italian-only article can be published and
   never shows Italian text as English. The codes must match `CONTENTFUL_LOCALES` in
   `projects/feature-blog/src/lib/articles/contentful-config.ts`.
2. Run the migration with a **management token** (create it in Settings → CMA tokens, use it
   locally, never commit or store it in the repo):

   ```sh
   pnpm exec contentful-migration --space-id <space id> --access-token <CMA token> \
     contentful/migrations/0001-create-article.cjs
   ```

## The `article` model

| Field         | Type      | Localised | Rules                                                                   |
| ------------- | --------- | --------- | ----------------------------------------------------------------------- |
| `title`       | Symbol    | yes       | required, max 120                                                       |
| `slug`        | Symbol    | yes       | required, unique, `^[a-z0-9]+(-[a-z0-9]+)*$`, max 100                   |
| `excerpt`     | Text      | yes       | required, 50–200 characters                                             |
| `body`        | Rich text | yes       | allow-list: h2, h3, lists, quote, hr, links, images; bold, italic, code |
| `cover`       | Asset     | no        | optional, image                                                         |
| `tags`        | Symbol[]  | no        | max 8, lowercase with hyphens                                           |
| `publishDate` | Date      | no        | required; "latest" means newest by this date                            |

Contentful's `unique` applies per locale; the site and the snapshot script also reject a slug
used by two different articles. Both languages of one article may share a slug: its page then
shows the reader's language. A translation exists when title, slug, excerpt and body are all filled
in that language.

`0001-create-article.test.mjs` checks the model offline against contentful-migration's own
validation schema (`pnpm test:tools`).
