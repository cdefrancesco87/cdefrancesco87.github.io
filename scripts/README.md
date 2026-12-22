# scripts

Shell scripts used by git hooks and CI.

| Script                    | Used by        | Purpose                                                         |
| ------------------------- | -------------- | --------------------------------------------------------------- |
| `check-ai-files.sh`       | pre-commit, CI | Fails if an AI instruction file is tracked or staged.           |
| `check-pushed-commits.sh` | pre-push       | Rejects a push containing a commit that breaks the commit rule. |

Tests live in `tools/` and run with `pnpm test:tools`.
