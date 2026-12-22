import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { describe, it } from 'node:test';

const require = createRequire(import.meta.url);
const createArticle = require('./0001-create-article.cjs');
// The same Joi schema contentful-migration uses to validate field validations offline.
const fieldValidations =
  require('contentful-migration/built/lib/offline-api/validator/schema/field-validations-schema.js').default;

/** A chainable stand-in: every call `x(value)` records `target[x] = value`. */
function recorder(target, extra = {}) {
  const proxy = new Proxy(target, {
    get: (object, name) =>
      extra[name] ??
      ((value) => {
        object[name] = value;
        return proxy;
      }),
  });
  return proxy;
}

/** Runs the migration against recorders: returns the content type and its fields. */
function record() {
  const contentType = { fields: {}, controls: {} };
  createArticle({
    createContentType(id) {
      contentType.id = id;
      return recorder(contentType, {
        createField: (fieldId) => recorder((contentType.fields[fieldId] = { id: fieldId })),
        changeFieldControl: (fieldId, namespace, widgetId, settings) => {
          contentType.controls[fieldId] = { widgetId, settings };
        },
      });
    },
  });
  return contentType;
}

describe('0001-create-article migration', () => {
  const article = record();

  it('creates the approved article model', () => {
    assert.equal(article.id, 'article');
    assert.deepEqual(Object.keys(article.fields), [
      'title',
      'slug',
      'excerpt',
      'body',
      'cover',
      'tags',
      'publishDate',
    ]);
  });

  it('localises text fields only', () => {
    const localized = Object.values(article.fields)
      .filter((field) => field.localized)
      .map((field) => field.id);
    assert.deepEqual(localized, ['title', 'slug', 'excerpt', 'body']);
  });

  it('keeps the slug unique and url-safe', () => {
    const { validations } = article.fields.slug;
    assert.ok(validations.some((rule) => rule.unique === true));
    const pattern = new RegExp(validations.find((rule) => rule.regexp).regexp.pattern);
    assert.ok(pattern.test('angular-signals-2026'));
    for (const bad of ['Angular', 'a--b', '-a', 'a_b', 'à']) assert.ok(!pattern.test(bad), bad);
  });

  it('declares only validations that contentful-migration accepts', () => {
    for (const field of Object.values(article.fields)) {
      for (const rule of [...(field.validations ?? []), ...(field.items?.validations ?? [])]) {
        const { error } = fieldValidations.validate(rule);
        assert.equal(error, undefined, `${field.id}: ${JSON.stringify(rule)}`);
      }
    }
  });
});
