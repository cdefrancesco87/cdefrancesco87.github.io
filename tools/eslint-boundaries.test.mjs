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
  [
    'projects/mfe-projects/src/app/page.ts',
    "import { toSignal } from '@angular/core/rxjs-interop';",
  ],
  ['projects/ui/src/lib/card.ts', "import { PERSON } from '@portfolio/content';"],
  ['projects/core/src/lib/x.ts', "import { PERSON } from '@portfolio/content';"],
  ['content/person.ts', "import { x } from '@portfolio/ui';"],
  ['projects/shell/src/app/app.ts', "import { PERSON } from '../../../../content/person';"],
  ['content/person.ts', "import { x } from '../projects/shell/src/app/app';"],
  ['projects/ui/src/lib/button.ts', "import { x } from '@portfolio/core';"],
  ['projects/core/src/lib/model.ts', "import { x } from '@portfolio/ui';"],
  ['projects/mfe-about/src/app/page.ts', "import { x } from '../../../shell/src/app/app';"],
  ['projects/shell/src/app/app.ts', "import { x } from '../../../mfe-about/src/app/app.routes';"],
  ['projects/mfe-about/src/app/page.ts', "import { x } from '../../../mfe-projects/src/app/x';"],
  ['projects/shell/src/app/app.ts', "import { x } from '../../../ui/src/lib/button';"],
  ['projects/ui/src/lib/button.ts', "import { x } from '../../../core/src/lib/model';"],
  ['projects/shell/src/app/app.ts', "import { ButtonModule } from 'primeng/button';"],
  ['projects/mfe-blog/src/app/page.ts', "import { providePrimeNG } from 'primeng/config';"],
  ['projects/core/src/lib/x.ts', "import { SelectButton } from 'primeng/selectbutton';"],
  ['content/person.ts', "import Aura from '@primeuix/themes/aura';"],
  ['projects/mfe-about/src/app/page.ts', "import { definePreset } from '@primeuix/themes';"],
];

const allowed = [
  ['projects/shell/src/app/app.ts', "import { toSignal } from '@angular/core/rxjs-interop';"],
  ['projects/shell/src/app/app.ts', "import { PERSON } from '@portfolio/content';"],
  ['projects/mfe-about/src/app/page.ts', "import { TECHNOLOGIES } from '@portfolio/content';"],
  ['content/person.ts', "import type { Person } from '@portfolio/core';"],
  ['content/index.ts', "export * from './person';"],
  ['projects/shell/src/app/app.ts', "import { x } from '@portfolio/ui';"],
  ['projects/mfe-about/src/app/page.ts', "import { x } from '@portfolio/core';"],
  ['projects/ui/src/lib/card.ts', "import { x } from './button';"],
  ['projects/ui/src/lib/card.spec.ts', "import { TestBed } from '@angular/core/testing';"],
  ['projects/core/src/lib/i18n.ts', "import { inject } from '@angular/core';"],
  ['projects/shell/src/app/app.ts', "import { Router } from '@angular/router';"],
  ['projects/ui/src/lib/card.ts', "import { x } from '../core-helpers';"],
  ['projects/shell/src/app/app.ts', "import { x } from './shell/layout';"],
  ['projects/ui/src/lib/card.ts', "import { x } from './core/src/x';"],
  ['projects/mfe-about/src/app/page.ts', "import { x } from './mfe-widgets/x';"],
  ['projects/ui/src/lib/choice.ts', "import { SelectButton } from 'primeng/selectbutton';"],
  ['projects/ui/src/lib/theme/preset.ts', "import Aura from '@primeuix/themes/aura';"],
  ['projects/shell/src/app/app.ts', "import { x } from './primeng-free';"],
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
