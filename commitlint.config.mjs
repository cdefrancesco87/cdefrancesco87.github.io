// @ts-check
/**
 * Commit rule: `type(scope): short summary`, e.g. `feat(fe): add button component`.
 * See CONTRIBUTING.md. The same rule checks PR titles in CI.
 */

export const TYPES = [
  'feat',
  'fix',
  'chore',
  'refactor',
  'docs',
  'test',
  'perf',
  'style',
  'build',
  'ci',
  'revert',
];

/** Add a scope only after agreeing on it: labels are derived from this list. */
export const SCOPES = ['fe', 'be', 'ops', 'ci', 'deps', 'docs'];

// AI tools are not credited in commits by project rule.
const AI_TRAILER =
  /^(co-authored-by|claude-session|generated-by)\s*:.*(claude|anthropic|copilot|cursor|gemini|openai|chatgpt)|^claude-session\s*:/im;

/** @type {import('@commitlint/types').UserConfig} */
export default {
  extends: ['@commitlint/config-conventional'],
  plugins: [
    {
      rules: {
        'no-ai-trailers': ({ raw }) => [
          !AI_TRAILER.test(raw ?? ''),
          'commits must not carry AI attribution trailers',
        ],
      },
    },
  ],
  rules: {
    'type-enum': [2, 'always', TYPES],
    'scope-enum': [2, 'always', SCOPES],
    'scope-empty': [2, 'never'],
    'header-max-length': [2, 'always', 72],
    'no-ai-trailers': [2, 'always'],
  },
};
