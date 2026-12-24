// Runs the <head> script against a stand-in document, as the browser would
// before first paint: theme, language and the christmas season it sets.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { runInNewContext } from 'node:vm';

const SCRIPT = readFileSync(
  new URL('../design-tokens/apply-saved-preferences.js', import.meta.url),
  'utf8',
);

/** Runs the script on `now` with `saved` in localStorage; returns <html>'s attributes. */
function run({ now = '2026-03-15T12:00:00', saved = {}, systemDark = false } = {}) {
  const attributes = {};
  const root = {
    lang: 'it',
    setAttribute: (name, value) => {
      attributes[name] = value;
    },
  };
  const RealDate = Date;
  class FixedDate extends RealDate {
    constructor(...args) {
      super(...(args.length ? args : [now]));
    }
  }
  runInNewContext(SCRIPT, {
    document: { documentElement: root },
    localStorage: { getItem: (key) => saved[key] ?? null },
    window: { matchMedia: () => ({ matches: systemDark }) },
    Date: FixedDate,
  });
  return { ...attributes, lang: root.lang };
}

describe('apply-saved-preferences', () => {
  it('sets the dark theme even when light was saved or the system is light', () => {
    assert.equal(run({ saved: { 'portfolio.theme': 'light' } })['data-theme'], 'dark');
    assert.equal(run({ systemDark: false })['data-theme'], 'dark');
  });

  it('keeps the saved language', () => {
    assert.equal(run({ saved: { 'portfolio.language': 'en' } }).lang, 'en');
    assert.equal(run().lang, 'it');
  });

  it('marks christmas from 1 December to 6 January, in local time', () => {
    const season = (now) => run({ now })['data-season'];
    assert.equal(season('2026-11-30T23:59:00'), undefined);
    assert.equal(season('2026-12-01T00:00:00'), 'christmas');
    assert.equal(season('2027-01-06T23:59:00'), 'christmas');
    assert.equal(season('2027-01-07T00:00:00'), undefined);
  });
});
