// @ts-check
/**
 * Import boundaries between workspace projects, kept apart from the main
 * config so a test can lint fixtures against them without type information.
 *
 * Dependencies only flow site -> sections -> ui/core/content and
 * content -> core. ui never depends on core or content (it is presentational:
 * data arrives as inputs), core never depends on ui or content. Sections
 * (projects/feature-*) never import each other or the site, so any of them
 * could become its own deployable, such as a Web Component, without a rewrite.
 */

// Regular expressions on the import specifier. Relative paths are matched
// only when they climb (../) straight into another project folder: a local
// folder named site, core or feature-* is not caught, and neither are package
// imports such as '@angular/core/testing'.
const RELATIVE = String.raw`^(\.\./)+`;
const SITE = `${RELATIVE}site/`;
const FEATURES = String.raw`^@portfolio/feature-[\w-]+(/|$)|` + `${RELATIVE}feature-[\w-]+/`;
const CORE = String.raw`^@portfolio/core(/|$)|` + `${RELATIVE}core/src/`;
const UI = String.raw`^@portfolio/ui(/|$)|` + `${RELATIVE}ui/src/`;
const CONTENT = String.raw`^@portfolio/content(/|$)|` + `${RELATIVE}content/`;
const LIBRARY_SOURCES = `${RELATIVE}((ui|core|feature-[\\w-]+)/src|content)/`;
const ANY_PROJECT = String.raw`^(\.\./)*projects/`;

// PrimeNG and its themes are bundled into @portfolio/ui and not shared through
// federation (ADR 0007): imported anywhere else they would load a second copy,
// without the theme configured by the shell.
const PRIMENG = {
  regex: String.raw`^(primeng|@primeuix/themes)(/|$)`,
  message: 'Only @portfolio/ui may import PrimeNG or @primeuix/themes: wrap the component in ui.',
};

/**
 * Each file group gets one config: ESLint replaces, not merges, a rule set twice
 * for the same file, so every restriction of a group is passed together.
 * @param {string[]} files
 * @param {...{ regex: string, message: string }} patterns
 * @returns {import('eslint').Linter.Config}
 */
function forbidImports(files, ...patterns) {
  return { files, rules: { 'no-restricted-imports': ['error', { patterns }] } };
}

/** @type {import('eslint').Linter.Config[]} */
export const boundaryConfigs = [
  forbidImports(['projects/ui/**/*.ts'], {
    regex: `${CORE}|${CONTENT}|${SITE}|${FEATURES}`,
    message: 'ui is presentational: it must not depend on core, content, a section or the site.',
  }),
  forbidImports(
    ['projects/core/**/*.ts'],
    {
      regex: `${UI}|${CONTENT}|${SITE}|${FEATURES}`,
      message: 'core must not depend on ui, content, a section or the site.',
    },
    PRIMENG,
  ),
  forbidImports(
    ['projects/site/**/*.ts'],
    {
      regex: LIBRARY_SOURCES,
      message: 'The site uses libraries through their @portfolio/* alias, never their sources.',
    },
    PRIMENG,
  ),
  forbidImports(
    ['projects/feature-*/**/*.ts'],
    {
      regex: `${SITE}|${FEATURES}|${LIBRARY_SOURCES}`,
      message:
        'A section must not import the site, another section or library sources: use @portfolio/ui, @portfolio/core and @portfolio/content.',
    },
    PRIMENG,
  ),
  forbidImports(
    ['content/**/*.ts'],
    {
      regex: `${UI}|${FEATURES}|${ANY_PROJECT}`,
      message:
        'content holds data only: it may use types from @portfolio/core, nothing else from the workspace.',
    },
    PRIMENG,
  ),
];
