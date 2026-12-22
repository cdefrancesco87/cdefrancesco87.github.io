#!/usr/bin/env bash
# pre-push hook: rejects the push if any commit being pushed breaks the commit
# rule (see CONTRIBUTING.md). Git passes one line per ref on stdin:
#   <local ref> <local sha> <remote ref> <remote sha>
set -euo pipefail

readonly ZERO=0000000000000000000000000000000000000000
failed=0

while read -r _local_ref local_sha _remote_ref remote_sha; do
  # Deleting a remote branch pushes no commits.
  [[ "$local_sha" == "$ZERO" ]] && continue

  if [[ "$remote_sha" == "$ZERO" ]]; then
    # New branch: check the commits that no remote branch contains yet.
    range=("$local_sha" --not --remotes)
  else
    range=("$remote_sha..$local_sha")
  fi

  for commit in $(git rev-list "${range[@]}"); do
    if ! git log -1 --format=%B "$commit" | pnpm exec commitlint --quiet; then
      echo "Commit $(git log -1 --format='%h %s' "$commit") breaks the commit rule." >&2
      failed=1
    fi
  done
done

if [[ "$failed" -ne 0 ]]; then
  echo "Push rejected. Fix the messages with: git rebase -i, then reword." >&2
  exit 1
fi
