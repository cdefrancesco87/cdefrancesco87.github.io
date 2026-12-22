// Creates the `article` content type (approved model, see contentful/README.md).
// Run locally with a management token, never committed:
//   pnpm exec contentful-migration --space-id <id> --access-token <CMA token> \
//     contentful/migrations/0001-create-article.cjs
// Locales are set up by hand first (README): it (default), en (optional, no fallback).

/** URL-safe slug: lowercase words joined by single hyphens. Kept in step with SLUG_PATTERN in core. */
const SLUG = '^[a-z0-9]+(-[a-z0-9]+)*$';
/** Tags use the same shape as technology ids, lowercased. */
const TAG = '^[a-z0-9]+(-[a-z0-9]+)*$';

/** @param {import("contentful-migration").default} migration */
module.exports = function createArticle(migration) {
  const article = migration
    .createContentType('article')
    .name('Article')
    .description('A blog article, in Italian and optionally English.')
    .displayField('title');

  article
    .createField('title')
    .name('Title')
    .type('Symbol')
    .localized(true)
    .required(true)
    .validations([{ size: { max: 120 } }]);

  article
    .createField('slug')
    .name('Slug')
    .type('Symbol')
    .localized(true)
    .required(true)
    .validations([
      { unique: true },
      { regexp: { pattern: SLUG }, message: 'Lowercase letters, digits and single hyphens.' },
      { size: { max: 100 } },
    ]);

  article
    .createField('excerpt')
    .name('Excerpt')
    .type('Text')
    .localized(true)
    .required(true)
    .validations([{ size: { min: 50, max: 200 } }]);

  article
    .createField('body')
    .name('Body')
    .type('RichText')
    .localized(true)
    .required(true)
    .validations([
      {
        enabledNodeTypes: [
          'heading-2',
          'heading-3',
          'ordered-list',
          'unordered-list',
          'blockquote',
          'hr',
          'hyperlink',
          'embedded-asset-block',
        ],
      },
      { enabledMarks: ['bold', 'italic', 'code'] },
      { nodes: { 'embedded-asset-block': [{ linkMimetypeGroup: ['image'] }] } },
    ]);

  article
    .createField('cover')
    .name('Cover')
    .type('Link')
    .linkType('Asset')
    .localized(false)
    .required(false)
    .validations([{ linkMimetypeGroup: ['image'] }]);

  article
    .createField('tags')
    .name('Tags')
    .type('Array')
    .localized(false)
    .required(false)
    .items({
      type: 'Symbol',
      validations: [{ regexp: { pattern: TAG }, message: 'Lowercase, hyphen-separated.' }],
    })
    .validations([{ size: { max: 8 } }]);

  article
    .createField('publishDate')
    .name('Publish date')
    .type('Date')
    .localized(false)
    .required(true);

  article.changeFieldControl('slug', 'builtin', 'slugEditor', { trackingFieldId: 'title' });
};
