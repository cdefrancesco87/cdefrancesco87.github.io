// Verifies the commit message rule: `type(scope): short summary`, with a
// mandatory scope from the agreed list and no AI attribution trailers.
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import lint from '@commitlint/lint';
import load from '@commitlint/load';

const config = await load({}, { cwd: fileURLToPath(new URL('..', import.meta.url)) });

/** @param {string} message */
async function isValid(message) {
  const result = await lint(message, config.rules, {
    parserOpts: config.parserPreset?.parserOpts,
    plugins: config.plugins,
  });
  return result.valid;
}

const valid = [
  'feat(fe): add button component',
  'fix(ops): keep the previous snapshot when the export is empty',
  'refactor(fe): extract the article card',
  'chore(deps): update angular to 21.2.29',
  'docs(docs): add the contentful fallback decision record',
  'ci(ci): run e2e on the assembled artifact',
];

const invalid = [
  ['missing scope', 'feat: add button component'],
  ['unknown scope', 'feat(frontend): add button component'],
  ['unknown type', 'feature(fe): add button component'],
  ['refactoring is not a type', 'refactoring(fe): extract the article card'],
  ['capitalised summary', 'feat(fe): Add button component'],
  ['trailing period', 'feat(fe): add button component.'],
  ['empty summary', 'feat(fe): '],
  [
    'AI co-author trailer',
    'feat(fe): add button\n\nCo-Authored-By: Claude <noreply@anthropic.com>',
  ],
  [
    'Claude session trailer',
    'feat(fe): add button\n\nClaude-Session: https://claude.ai/code/session_x',
  ],
];

describe('commit message rule', () => {
  for (const message of valid) {
    it(`accepts "${message}"`, async () => {
      assert.equal(await isValid(message), true);
    });
  }
  for (const [reason, message] of invalid) {
    it(`rejects ${reason}`, async () => {
      assert.equal(await isValid(message), false);
    });
  }
});
