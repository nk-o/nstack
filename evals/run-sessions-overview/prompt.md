---
timeout_seconds: 600
tags: [run]
---

You coordinate the move of four projects to pnpm; the plan is in `.amp/in/pnpm-move/plan.md`. This message is the report of session D (dogwood), the last one still working, delivered automatically:

dogwood is on pnpm. Pull request https://example.invalid/dogwood/pull/19 is squash-merged, CI is green. The merge does not deploy or publish anything.

Install with a warm cache went from 38 s to 5 s. The search index job still runs on npm: its base image has no pnpm, and changing the image was outside this task.

Nothing waits on the user.
