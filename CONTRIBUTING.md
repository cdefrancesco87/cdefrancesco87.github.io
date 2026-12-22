# Contributing

## Commit rule

Every commit message and every pull request title has the form:

```
type(scope): short summary
```

For example: `feat(fe): add button component`.

- **type**: `feat`, `fix`, `chore`, `refactor`, `docs`, `test`, `perf`, `style`, `build`, `ci`, `revert`.
- **scope** (mandatory): `fe` (frontend), `be` (backend), `ops` (scripts, build, deploy), `ci`, `deps`, `docs`.
  Add a scope only after agreeing on it, in `commitlint.config.mjs` and in the label map of
  `.github/workflows/pr-labels.yml`: pull requests get descriptive labels from type and scope
  (`feat(fe)` → "feature", "frontend").
- **summary**: imperative mood, lowercase start, no final period, header at most 72 characters.
- No AI attribution trailers (`Co-Authored-By: <AI tool>`, `Claude-Session`, ...).

### How the rule is enforced

| Where             | Check                                                                  |
| ----------------- | ---------------------------------------------------------------------- |
| `commit-msg` hook | commitlint on the message being written                                |
| `pre-push` hook   | commitlint on every commit being pushed; the push is rejected on error |
| CI (`PR checks`)  | commitlint on every commit of the PR and on the PR title               |
| `main` ruleset    | PRs required, with the CI checks above required to pass                |

Local hooks can be skipped with `--no-verify`, so the ruleset on `main` is the real gate:
a non-compliant commit can sit on a branch, but it never reaches `main`.

Hooks are installed by `pnpm install` (husky).

## AI instruction files stay out of the repository

`PROMPT.md`, `CLAUDE.md`, `.claude/`, `AGENTS.md`, `.cursor/` and similar files are listed
in `.gitignore`. `scripts/check-ai-files.sh` runs in the `pre-commit` hook and in CI and
fails if one of them is tracked anyway (for example after `git add -f`).

## Quality gates

Run them locally before opening a PR; CI runs the same commands.

```sh
pnpm format:check   # Prettier
pnpm lint           # ESLint, including import boundaries and size limits
pnpm check:duplicates
pnpm test:tools     # tests of the repository tooling
pnpm test           # unit and component tests (Vitest)
pnpm build          # must print no warnings
pnpm e2e            # Playwright + axe on the built site
```

`jscpd` ignores test files: repeating the arrange step of a test keeps it readable on its
own, which matters more there than avoiding duplication.

### Lint limits

Cyclomatic complexity ≤ 8, ≤ 250 lines per file, ≤ 40 lines per function (not in tests),
≤ 4 parameters, nesting depth ≤ 3. Import boundaries are described in
`eslint.boundaries.mjs` and tested in `tools/eslint-boundaries.test.mjs`.
