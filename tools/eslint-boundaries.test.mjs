// Verifies that the import boundaries in eslint.boundaries.mjs reject the
// dependencies the architecture forbids and accept the allowed ones.
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { ESLint } from 'eslint';
import tseslint from 'typescript-eslint';
import { boundaryConfigs } from '../eslint.boundaries.mjs';

const eslint = new ESLint({
  overrideConfigFile: true,
  overrideConfig: [
    { files: ['**/*.ts'], languageOptions: { parser: tseslint.parser } },
    ...boundaryConfigs,
  ],
});

/** @param {string} filePath @param {string} source */
async function boundaryErrors(filePath, source) {
  const [result] = await eslint.lintText(source, { filePath });
  return result.messages.filter((message) => message.ruleId === 'no-restricted-imports');
}

const forbidden = [
  ['projects/ui/src/lib/card.ts', "import { PERSON } from '@portfolio/content';"],
  ['projects/core/src/lib/x.ts', "import { PERSON } from '@portfolio/content';"],
  ['content/person.ts', "import { x } from '@portfolio/ui';"],
  ['projects/site/src/app/app.ts', "import { PERSON } from '../../../../content/person';"],
  ['content/person.ts', "import { x } from '../projects/site/src/app/app';"],
  ['projects/ui/src/lib/button.ts', "import { x } from '@portfolio/core';"],
  ['projects/core/src/lib/model.ts', "import { x } from '@portfolio/ui';"],
  ['projects/ui/src/lib/card.ts', "import { routes } from '@portfolio/feature-about';"],
  ['projects/core/src/lib/model.ts', "import { routes } from '@portfolio/feature-blog';"],
  ['content/person.ts', "import { routes } from '@portfolio/feature-projects';"],
  // Sections never depend on each other or on the site: each could become
  // its own deployable (a Web Component) without being rewritten.
  ['projects/feature-about/src/lib/page.ts', "import { routes } from '@portfolio/feature-blog';"],
  ['projects/feature-about/src/lib/page.ts', "import { x } from '../../../site/src/app/app';"],
  [
    'projects/feature-about/src/lib/page.ts',
    "import { x } from '../../../feature-projects/src/lib/x';",
  ],
  [
    'projects/site/src/app/app.ts',
    "import { x } from '../../../feature-about/src/lib/about-page';",
  ],
  ['projects/site/src/app/app.ts', "import { x } from '../../../ui/src/lib/button';"],
  ['projects/feature-blog/src/lib/page.ts', "import { x } from '../../../ui/src/lib/button';"],
  ['projects/ui/src/lib/button.ts', "import { x } from '../../../core/src/lib/model';"],
  ['projects/site/src/app/app.ts', "import { ButtonModule } from 'primeng/button';"],
  ['projects/feature-blog/src/lib/page.ts', "import { providePrimeNG } from 'primeng/config';"],
  ['projects/core/src/lib/x.ts', "import { SelectButton } from 'primeng/selectbutton';"],
  ['content/person.ts', "import Aura from '@primeuix/themes/aura';"],
  ['projects/feature-about/src/lib/page.ts', "import { definePreset } from '@primeuix/themes';"],
];

const allowed = [
  ['projects/site/src/app/app.routes.ts', "import { routes } from '@portfolio/feature-about';"],
  ['projects/site/src/app/app.ts', "import { toSignal } from '@angular/core/rxjs-interop';"],
  [
    'projects/feature-projects/src/lib/page.ts',
    "import { toSignal } from '@angular/core/rxjs-interop';",
  ],
  ['projects/site/src/app/app.ts', "import { PERSON } from '@portfolio/content';"],
  ['projects/feature-about/src/lib/page.ts', "import { TECHNOLOGIES } from '@portfolio/content';"],
  ['content/person.ts', "import type { Person } from '@portfolio/core';"],
  ['content/index.ts', "export * from './person';"],
  ['projects/site/src/app/app.ts', "import { x } from '@portfolio/ui';"],
  ['projects/feature-about/src/lib/page.ts', "import { x } from '@portfolio/core';"],
  ['projects/feature-blog/src/lib/pages/list.ts', "import { x } from '../../articles/article';"],
  ['projects/ui/src/lib/card.ts', "import { x } from './button';"],
  ['projects/ui/src/lib/card.spec.ts', "import { TestBed } from '@angular/core/testing';"],
  ['projects/core/src/lib/i18n.ts', "import { inject } from '@angular/core';"],
  ['projects/site/src/app/app.ts', "import { Router } from '@angular/router';"],
  ['projects/ui/src/lib/card.ts', "import { x } from '../core-helpers';"],
  ['projects/site/src/app/app.ts', "import { x } from './site/layout';"],
  ['projects/ui/src/lib/card.ts', "import { x } from './core/src/x';"],
  ['projects/feature-about/src/lib/page.ts', "import { x } from './feature-widgets/x';"],
  ['projects/ui/src/lib/choice.ts', "import { SelectButton } from 'primeng/selectbutton';"],
  ['projects/ui/src/lib/theme/preset.ts', "import Aura from '@primeuix/themes/aura';"],
  ['projects/site/src/app/app.ts', "import { x } from './primeng-free';"],
];

describe('import boundaries', () => {
  for (const [filePath, source] of forbidden) {
    it(`rejects ${source} in ${filePath}`, async () => {
      assert.equal((await boundaryErrors(filePath, source)).length, 1);
    });
  }
  for (const [filePath, source] of allowed) {
    it(`accepts ${source} in ${filePath}`, async () => {
      assert.deepEqual(await boundaryErrors(filePath, source), []);
    });
  }
});
