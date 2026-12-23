---
name: implement
description: >-
  Builds an approved spec task by task until every plan.md checkbox is ticked and every
  acceptance criterion is verified in the running product. Use when asked to implement, build, or
  continue a spec, or when the user names a spec folder. Without an approved plan.md, run `spec`
  first.
---

# Implement a spec

Find the spec: the folder the user named, else the one folder under `.amp/in/specs/` or `specs/`
whose plan.md still has `- [ ]` tasks; when several do, ask which. Read plan.md, and spec.md
when present, in full before the first edit. A plan-only spec carries its acceptance criteria
and decisions at the top of plan.md under **Done when** and **Decisions**.

## Before the first edit

- The working tree is clean, or the changes in it belong to this spec; otherwise ask.
- When plan.md has `Planned at. <sha>`, run `git diff --stat <sha>..HEAD` on the files the
  unchecked tasks name and read what changed. A task already done is ticked, a moved file is
  fixed in place, each with a line under **Deviations**. A change that contradicts a decision
  is a conflict: stop and show it.
- Run the project's checks once. A failure that is already there gets reported, not fixed.
- Follow `oneshot` for the kind of work, the base behavior to keep, and the review depth.

## Loop

Take the next unchecked task in plan order: make the smallest change that does what it says,
run its check until it passes, tick its box. At the end of a stage run its **Verify**, then
commit with `commit-message`. The checkboxes are the state, so an interrupted run resumes from
them in this thread or a new one.

Build the tasks here, one after another, unless **Split or stay** in `oneshot` says otherwise. When
the tasks or stages of one pull request together overflow this session's context and write different
files, give each subagent the spec folder's absolute path, its tasks, and the files it may write. A
stage that is a job of its own, with its own pull request and review, goes to a separate session. A
session in another checkout does not see `.amp/in/`, so its brief carries the stage's text, the
decisions, and what the stages share. This session ticks the boxes when the results are in.

## Deviations

- A wrong detail in the plan (a file moved, a name differs): fix it, add one line under
  **Deviations** in plan.md.
- A conflict with the spec, or a recorded decision reality has broken: stop and ask.
- Something the plan does not say that a user will notice: decide it as **Decisions** in `using-nstack` says and add
  a `decided:` line under **Deviations**.

## Finish

Run the full checks once: `oneshot`'s checks are that run, so do not add another. Then walk every
acceptance criterion in the running product, with
screenshots for the visual ones and the base commit captured beside them when a user already
sees that screen. An unverified criterion is reported as unverified. The reply names the spec
folder, each deviation the user might overturn, and what waits on them.
