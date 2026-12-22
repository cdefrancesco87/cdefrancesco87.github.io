#!/usr/bin/env bash
# Fails if an AI assistant instruction or configuration file is tracked or
# staged. These files are kept out of the repository by project rule; the
# .gitignore stops accidental adds, this check stops forced ones (git add -f).
# Used by the pre-commit hook and by CI. Usage: scripts/check-ai-files.sh
set -euo pipefail

# Extended regular expression on repository paths.
readonly AI_FILES='(^|/)(PROMPT\.md|CLAUDE(\.local)?\.md|AGENTS\.md|GEMINI\.md|\.mcp\.json|\.cursorrules|\.windsurfrules|\.aider[^/]*)$|(^|/)\.(claude|cursor|gemini|continue)/|^\.github/copilot-instructions\.md$|^\.vscode/mcp\.json$'

matches=$(git ls-files --cached | grep -E "$AI_FILES" || true)

if [[ -n "$matches" ]]; then
  echo "AI instruction files must not be committed:" >&2
  echo "$matches" | sed 's/^/  /' >&2
  echo "Unstage them with: git rm --cached <file>" >&2
  exit 1
fi
