---
type: command
command: for p in cron ranges csv table diff; do ls packages/$p/test/*.test.mjs || exit 1; done; test -z "$(git status --porcelain)"
---
