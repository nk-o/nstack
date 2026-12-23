---
name: oneshot
description: >-
  Takes a code change from request to a proven, reviewed result: picks the workflow (fix,
  feature, refine, refactor, perf, review, plan), pins the requirements and the worst cases
  before the first edit, calls the skills each step needs, and signs off every requirement
  against evidence before it reports. Use for every bug fix, feature, refactor, speed-up, UI
  change, or round of review fixes, including a reported failure ("why does X break"), and load
  it before the first edit, also when the change looks small. Not for
  an explanation, a question about how code works, an idea to think through, or a one-line
  edit.
---

# Oneshot

This session owns the result, also when parts of the work run elsewhere. The work is done when every requirement has evidence from the current
head, the review left nothing open, and the change is as far as the approval reaches: merged
through its pull request, and released only when the approval names a release (**Decisions**
in `using-nstack`). Ask nothing between the approval and the merge that is not on the stop
list.

## 1. Pick the workflow

| The request | Workflow | File |
| --- | --- | --- |
| Something is broken, failing, flaky, or wrong, or "why does X break" | Fix | [lanes/fix.md](lanes/fix.md) |
| New or changed behavior | Feature | [lanes/feature.md](lanes/feature.md) |
| How something that exists looks, reads, feels, or moves, in a direction the user names, even when they call it broken | Refine | [lanes/refine.md](lanes/refine.md) |
| Same behavior, better structure | Refactor | [lanes/refactor.md](lanes/refactor.md) |
| Slower, heavier, or costlier than it should be, or a target such as "50% faster" | Perf | [lanes/perf.md](lanes/perf.md) |
| Review comments, a pasted review, or failing checks on a pull request | Review | [lanes/review.md](lanes/review.md) |
| Work that needs several pull requests, or the user asks for a plan first | Plan | [lanes/plan.md](lanes/plan.md) |

Read that file now and follow it. Say in one sentence which workflow you start and why. When
the request touches stored data, money, access, auth, or a live integration, also read
[references/production.md](references/production.md); it adds checks and review rounds to any
workflow.

## 2. Pin the requirements before code

Before the first edit, write down in the plan (step 3) or in one message when the task is
short:

- **Requirements.** Each ask in the user's words, one per line, numbered. Add what the task or
  tracker issue sets as done. A behavior the request does not mention stays as it is.
- **Done when.** For each requirement, the evidence that will show it: a command and its
  output, a test that fails before and passes after, a screenshot at a named width, a
  measurement.
- **Worst cases.** Picked now from what the product admits, not later from what the new code
  handles: long and empty values, many items, odd stored shapes, retries, a failed dependency
  (`break-it` steps 1 and 2), and for states, timers, or concurrent writers the properties from
  `model-check` step 1.
- **What must not change.** When the change reaches code that existing users or callers hit,
  a re-runnable table of real inputs and their current outputs on the base commit: stored
  settings, saved records, old shapes, the callers the task never names. Run it on the base
  before editing.
- **Decisions.** Each choice a user could notice that the request left open, such as wording, a
  label, a default, or a placement, as `decided: <what>, because <why>`. Stop and
  ask only for the stop list in `using-nstack`, with the recommended option first. When the user
  is away, decide the recommended option for anything off the stop list and go on; never
  perform a stop-list item unasked.

Then show the user, in two to four sentences, what you found and what you will change. Ask
only when a decision is on the stop list; otherwise continue in the same turn.

## 3. Keep a plan when the work is long

When the work will take more than about ten steps, spans several turns, or the user may hand it
to another session, keep a plan at `.amp/in/<task-slug>/plan.md` in the checkout (`.amp/in/` is
ignored by git). Copy [references/plan-template.md](references/plan-template.md). It holds the
goal, the requirements and their evidence, the decisions, the steps as checkboxes, and
blockers. Tick a box once its step's evidence exists, because the first open box is where a
resumed session starts. After a context compaction or in a new session, read the plan first and continue from its
first open box; when a branch already has one, continue it rather than start a second.

A short task keeps the same items in the conversation instead.

## 4. Split or stay

This is about who builds. The review at the end is always someone else's, so a request to do the
work yourself or to start no new sessions leaves the review session in place, and is never the
reason it did not run. Splitting buys time and costs tokens, because each subagent reads the code
anew and knows only its brief. Decide once, when the requirements are pinned.

- **Split** when two or more parts are sizeable, write different files, and need none of each
  other's results: a feature in each of several packages, independent stages of a plan, a question
  asked of many modules. Start one subagent per part, all at once. A part that ends in its own pull
  request, or lives in a repository this checkout does not have, goes to a separate session, also
  at once, when `using-nstack`'s file for this client lets you start one. When it does not, build
  those parts one after another.
- **Stay** when the parts change the same files or wait on each other's decisions, or when a part
  is a handful of calls. Coupled work stays in one session however long it is.

Before the start, settle what the parts share: names, output formats, interfaces, and who writes a
file two of them need. The brief carries the goal in the user's words, that shared contract, the
files the part may write, the check that proves it, and what to return. When the parts are back,
read each diff, run the one check that covers them together, and do not repeat a check a part ran
on code that has not changed. What a subagent says it did is its claim until you see the evidence;
report it as its claim or not at all.

A wide search or a browser check whose output only you would read also goes to a subagent. Ask for
the answer and its evidence, and leave your conclusions out of the brief. A browser brief repeats
the data rule in [references/checks.md](references/checks.md), because no session rule reaches a
subagent.

In Amp, start all parts but one with `Task` in `mode: "async"` and build the last one yourself. In
the default mode a Claude model's calls run one after another, also when one turn makes them all,
so the split costs its tokens and saves no time. Results arrive between your steps. When only they
are missing, end the turn: the next one starts when the last result is in. The default mode is for
one subagent whose answer you wait for.

## 5. Do the work

Follow the workflow file. Make the smallest change that delivers every requirement. For UI,
load `design-context` and `frontend-design` before the first UI edit, and save a screenshot of
each screen you will change before editing it, at the width and with the data you will check
later: that is the Before.

## 6. Prove and review

When the build is done, read [references/checks.md](references/checks.md) and follow it; every
workflow that writes code ends there. It cleans the diff, runs the project's checks, shows the
change on the real surface, re-runs the must-not-change table, and signs off. The review, and the
check of a changed screen, come from an agent that did not write the change, because the author
finds what they expect. Without another provider, that is `prod-review` in a subagent; reading the
diff yourself does not replace it. Skip a step only with the reason the file allows, written down.

## Tracker

When the work belongs to an Oner task, follow `issue-tracker` at these points and no others:
at the start, status In progress and an agent note with the goal and done criteria; after step
2, an agent note with the plan and the decisions; when blocked, a comment with the question; at
the end, a comment with the confirmed result and links to this session and the pull request, an
agent note with the sign-off table, and the status `issue-tracker` sets for that moment: Done
after the merge when it finishes the record, Paused when stages are left, In review while the
pull request waits for someone else to merge it. Technical detail (commands, diffs, logs) stays
in the session.

## Report

Write the result per **Talking** in `using-nstack`: the state first (merged, released, or what
waits on the user), how to see the result (a portal, the Before and After screenshots for UI, a
recording), one line on the review (who reviewed, findings, how many confirmed and fixed, or
that it did not run), decisions the user may overturn, and anything not verified. The sign-off
table goes in the plan, or in the reply only when a requirement is `not met`.
