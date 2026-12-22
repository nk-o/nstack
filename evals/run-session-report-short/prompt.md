---
timeout_seconds: 600
tags: [run]
---

You coordinate the move of four projects to pnpm; the plan is in `.amp/in/pnpm-move/plan.md`. This message is the report of session B (birch), delivered automatically:

birch is on pnpm. Pull request https://example.invalid/birch/pull/7 is squash-merged, CI is green. The merge does not deploy or publish anything.

Measurements, before and after: install with a warm cache 50 s to 9 s, repeated install 4.1 s to 0.2 s, type check 8.5 s and 3 GB to 2.4 s and 0.3 GB, build 34 s to 20 s, lint 2.5 s to 1.1 s, tests 315 s to 291 s.

What broke and how I fixed it:
- Route tracing did not find esbuild under pnpm; the paths are corrected.
- patch-package is replaced with pnpm patch, and the menu patch is ported to the new editor version.
- The linter re-sorted classes in 822 lines; the resulting class sets are the same.
- The database CLI renamed an option; the config and the script are updated.

The external review found two problems, both confirmed and fixed. jsdom stays on 30, because 31 breaks 7 preview tests. The account test is flaky on main too, 2 failures in 7 runs.

Nothing waits on the user.
