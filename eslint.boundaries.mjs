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
const APPLICATION_IMPORTS = `${APPLICATIONS}|${RELATIVE}((ui|core)/src|content)/`;
const APPLICATION_MESSAGE =
  'Applications must not import each other or library sources: use @portfolio/ui, @portfolio/core and @portfolio/content.';
const CONTENT = String.raw`^@portfolio/content(/|$)|` + `${RELATIVE}content/`;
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
    regex: `${CORE}|${CONTENT}|${APPLICATIONS}`,
    message: 'ui is presentational: it must not depend on core, content or any application.',
  }),
  forbidImports(
    ['projects/core/**/*.ts'],
    {
      regex: `${UI}|${CONTENT}|${APPLICATIONS}`,
      message: 'core must not depend on ui, content or any application.',
    },
    PRIMENG,
  ),
  forbidImports(
    ['projects/shell/**/*.ts'],
    { regex: APPLICATION_IMPORTS, message: APPLICATION_MESSAGE },
    PRIMENG,
  ),
  // A remote gets the shell's copy of each shared package. A secondary entry
  // point the shell never imports (rxjs-interop) is not shared, so the remote
  // would load its own copy, bound to a second Angular core (error NG0203).
  forbidImports(
    ['projects/mfe-*/**/*.ts'],
    { regex: APPLICATION_IMPORTS, message: APPLICATION_MESSAGE },
    {
      regex: '^@angular/core/rxjs-interop$',
      message: 'Remotes must not use @angular/core/rxjs-interop: the shell does not share it.',
    },
    PRIMENG,
  ),
  forbidImports(
    ['content/**/*.ts'],
    {
      regex: `${UI}|${ANY_PROJECT}`,
      message:
        'content holds data only: it may use types from @portfolio/core, nothing else from the workspace.',
    },
    PRIMENG,
  ),
];
