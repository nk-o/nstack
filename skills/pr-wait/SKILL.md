---
name: pr-wait
description: >-
  Checks whether a pull request is ready (checks, reviews, conflicts), handles failures or
  feedback, and waits only for what is actually pending. Use after opening or pushing to a PR,
  when asked to watch or babysit one, on a CI or comment event, or when verifying readiness. For
  one pass over feedback, use `resolve-review`.
argument-hint: "[pull request number or URL]"
---

# Watch a pull request

A pull request needs watching only while something on it is still pending. Decide that first,
and wait for nothing else: a thread holding a subscription that will never fire shows as
waiting forever.

## 1. Look once

On the current head, find:

- **Checks.** The checks and statuses GitHub reports for the head commit (`gh pr checks <pr>`,
  or `github_repo_ci_status` with the head SHA), the base branch's required checks, and whether
  the repository has a workflow or external CI whose triggers match this push. No workflow, no
  external status, and no required check means the repository has no PR CI.
- **Reviews.** Whether a review is expected: required approving reviews in the base branch's
  protection, reviewers requested on the PR, code owners whose review is required, or a review
  bot the repository runs (a review workflow, a bot config file, or a bot that already reviewed
  an earlier PR).
- **Existing feedback and conflicts.** Handle them now with the [event rules](references/events.md),
  before any waiting.

## 2. Ready now, or wait for what is pending

**Ready** when the head has passing gating checks, completed expected bot reviews, no thread
awaiting your answer, and no conflict. Gating checks are the branch's required checks, or every
applicable CI check when none are required. With no PR CI, or when the repository uses a local
gate instead, `green-repo` on the current head is the gate. A preview deployment gates
readiness only when the branch, repository policy, or the user requires it. On GitHub, a
combined status of `pending` with `statuses: []` means no status was reported, not that one is
running. Name the check or review that blocks readiness.

When it is ready, go to step 3. Otherwise wait for exactly what is pending:

- **Checks pending on the head**: one CI subscription for that commit, through `tool_search`
  and `code_exec`: `create_github_subscription` with `filter_kind: "ci"`, the repository,
  `commit_sha`, `branch`, and `automatic: true`. First `list_github_subscriptions` with
  `scope: "this-thread"`; when the thread already has one for that commit, such as the one Amp's
  push follow-up created, reuse it. Amp removes a CI subscription once its checks finish.
- **A review expected and not in yet**: one `pr-comments` subscription for the PR, again reusing
  an existing one. Without an expected review, do not subscribe to comments; a human who
  comments later reaches the user on GitHub.
- When a subscription cannot be created, such as when the Amp GitHub app is not on the
  repository, run `<this skill's directory>/pr-wait.mjs <pr>` in the foreground with the host's
  longest timeout. Its header defines its exit codes. Restart it after a push, after acting on
  exit 1, or after a resume; a running process holding the lock already owns the watch.

Then end the turn. On each event, act on the latest head with the [event rules](references/events.md),
push, and repeat from step 1.

When the user asked you to watch or babysit the PR, subscribe to comments even when no review is
expected, until they say to stop.

## 3. Hand it back

When the PR is ready, or the watch stops for a blocker only the user can clear:

1. `list_github_subscriptions` with `scope: "this-thread"` and delete, with
   `delete_github_subscription`, every `ci` and `pr-comments` subscription for this PR and its
   commits, whoever created it. Keep one only when the user asked to keep watching. Without
   this, the thread keeps showing "Waiting for comments" on a PR that is finished.
2. Report the PR, the verified head and what made it ready (the checks, the reviews, or
   `green-repo` when there is no CI), and any blocker.

Merging and deploying follow the project's Ship setting in Amp, not this skill.
