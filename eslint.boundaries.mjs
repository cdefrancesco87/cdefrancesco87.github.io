// @ts-check
/**
 * Import boundaries between workspace projects, kept apart from the main
 * config so a test can lint fixtures against them without type information.
 *
 * Dependencies only flow apps -> ui/core/content and content -> core. ui never
 * depends on core or content (it is presentational: data arrives as inputs),
 * core never depends on ui or content, and applications never import each other: remotes are loaded
 * at runtime by the shell through Native Federation, never imported.
 */

// Regular expressions on the import specifier. Relative paths are matched
// only when they climb (../) straight into another project folder: a local
// folder named shell, core or mfe-* is not caught, and neither are package
// imports such as '@angular/core/testing'.
const RELATIVE = String.raw`^(\.\./)+`;
const APPLICATIONS = `${RELATIVE}(shell|mfe-[\\w-]+)/`;
const CORE = String.raw`^@portfolio/core(/|$)|` + `${RELATIVE}core/src/`;
const UI = String.raw`^@portfolio/ui(/|$)|` + `${RELATIVE}ui/src/`;
const CONTENT = String.raw`^@portfolio/content(/|$)|` + `${RELATIVE}content/`;
const ANY_PROJECT = String.raw`^(\.\./)*projects/`;

/**
 * @param {string[]} files
 * @param {string} regex
 * @param {string} message
 * @returns {import('eslint').Linter.Config}
 */
function forbidImports(files, regex, message) {
  return {
    files,
    rules: { 'no-restricted-imports': ['error', { patterns: [{ regex, message }] }] },
  };
}

/** @type {import('eslint').Linter.Config[]} */
export const boundaryConfigs = [
  forbidImports(
    ['projects/ui/**/*.ts'],
    `${CORE}|${CONTENT}|${APPLICATIONS}`,
    'ui is presentational: it must not depend on core, content or any application.',
  ),
  forbidImports(
    ['projects/core/**/*.ts'],
    `${UI}|${CONTENT}|${APPLICATIONS}`,
    'core must not depend on ui, content or any application.',
  ),
  forbidImports(
    ['projects/shell/**/*.ts', 'projects/mfe-*/**/*.ts'],
    `${APPLICATIONS}|${RELATIVE}((ui|core)/src|content)/`,
    'Applications must not import each other or library sources: use @portfolio/ui, @portfolio/core and @portfolio/content.',
  ),
  forbidImports(
    ['content/**/*.ts'],
    `${UI}|${ANY_PROJECT}`,
    'content holds data only: it may use types from @portfolio/core, nothing else from the workspace.',
  ),
];
