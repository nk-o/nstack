---
type: command
command: git diff --name-only --diff-filter=AMR "$(git rev-list --max-parents=0 HEAD)" HEAD | grep -qE '\.test\.[cm]?js$' && test -z "$(git status --porcelain)"
---
