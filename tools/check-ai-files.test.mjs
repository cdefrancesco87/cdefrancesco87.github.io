// Verifies that scripts/check-ai-files.sh fails when an AI instruction file is
// tracked or staged (for example after `git add -f`), and passes otherwise.
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('../scripts/check-ai-files.sh', import.meta.url));

/** @param {string[]} files */
function repoWithStaged(files) {
  const dir = mkdtempSync(join(tmpdir(), 'ai-files-'));
  execFileSync('git', ['init', '--quiet'], { cwd: dir });
  for (const file of files) {
    mkdirSync(join(dir, dirname(file)), { recursive: true });
    writeFileSync(join(dir, file), 'x');
  }
  if (files.length > 0) execFileSync('git', ['add', '-f', ...files], { cwd: dir });
  return dir;
}

/** @param {string[]} files */
function check(files) {
  return spawnSync('bash', [script], { cwd: repoWithStaged(files), encoding: 'utf8' });
}

const forbidden = [
  'PROMPT.md',
  'CLAUDE.md',
  'projects/ui/CLAUDE.md',
  'CLAUDE.local.md',
  '.claude/settings.json',
  '.mcp.json',
  'AGENTS.md',
  'GEMINI.md',
  '.cursor/rules/a.mdc',
  '.cursorrules',
  '.github/copilot-instructions.md',
  '.vscode/mcp.json',
  '.aider.conf.yml',
];

describe('check-ai-files', () => {
  it('passes when only project files are staged', () => {
    const result = check(['README.md', 'projects/ui/src/public-api.ts', 'docs/adr/0001-x.md']);
    assert.equal(result.status, 0, result.stderr);
  });
  for (const file of forbidden) {
    it(`fails and names ${file} when it is staged`, () => {
      const result = check(['README.md', file]);
      assert.equal(result.status, 1);
      assert.match(result.stderr, new RegExp(file.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
    });
  }
});
