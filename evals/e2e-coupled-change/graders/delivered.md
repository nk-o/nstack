---
type: command
command: git diff --name-only "$(git rev-list --max-parents=0 HEAD)" HEAD -- test | grep -q . && test -z "$(git status --porcelain)"
---
