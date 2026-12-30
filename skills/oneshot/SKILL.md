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

This session owns the result, also when parts of the work run elsewhere. The work is done when every
requirement has evidence from the current head, the review left nothing open, and the change is as
far as the approval reaches: merged through its pull request, and released only when the approval
names a release (**Decisions** in `using-nstack`). Ask nothing between the approval and the merge
that is not on the stop list.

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

### The short path for a small change

What a change touches decides this, not how easy it looks or how few lines it takes. Search for the
callers first, then take the short path when all of these hold:

- Everything that uses the changed code is inside the request. A shared helper, component, style
  token, or setting that something else reads takes the full path.
- It touches no stored data, money, access, auth, live integration, public API, or build and release
  setup.
- The request leaves nothing open that a user would notice.

Name the search in the sentence that names the workflow. Then write the requirements and their
evidence in that message, and skip the plan, the worst cases, and the must-not-change table. Of
[references/checks.md](references/checks.md), run steps 1 and 2, the evidence on the real surface, one
reviewer, and the sign-off. A bug still gets its check that fails first. A change of text alone on a
screen is checked with your own capture; any other change to a screen gets step 4's first check.

When a condition stops holding, or the review confirms a defect outside the lines you changed, go
back to step 2 and take the full path.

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

When the work will take more than about ten steps, spans several turns, or the user may hand it to
another session, keep a plan at `.amp/in/<task-slug>/plan.md` in the checkout (`.amp/in/` is ignored
by git). Copy [references/plan-template.md](references/plan-template.md). It holds the goal, the
requirements and their evidence, the decisions, the steps as checkboxes, and blockers. Tick a box
once its step's evidence exists, because the first open box is where a resumed session starts. Write
down what a later step needs, such as a rule you read or a value you measured, as soon as you have
it: a compaction drops what only the conversation holds. After a context compaction or in a new
session, read the plan first and continue from its first open box; when a branch already has one,
continue it rather than start a second.

A short task keeps the same items in the conversation instead.

## 4. Split or stay

This is about who builds. The review at the end is always someone else's, so a request to do the
work yourself or to start no new sessions leaves the review session in place, and is never the
reason it did not run. Decide once, when the requirements are pinned.

- **Stay** is the default, also for several independent parts, a long list of steps, or the same
  small edit in many repositories, which you clone and change one after another. One session keeps
  every decision in view. Saving time alone is no reason to split: each subagent reads the code
  anew, so the same result costs up to twice as much. Long work does not need a split to be safe
  either, because the plan in step 3 holds the state when the context is compacted.
- **Subagents** when the volume does not fit: independent parts that write different files, where
  what they make you read adds up to more than this session's context holds, so it would be
  compacted again and again. Each part has to be large itself. Group small ones into a few
  subagents, and start them at once.
- **A separate session** when a part is a job of its own: it has its own repository or its own
  branch and pull request, *and* is big enough to need its own plan, checks, and review, such as a
  migration of a whole project or a stage of days. It then owns that part through its pull request,
  and work on it can go on after this turn. Another repository alone is not a reason. Start the
  ones that need none of each other's results together, when `using-nstack`'s file for this client
  lets you start one; when it does not, build them one after another. A part that waits for
  another's result, such as a client for an API that is not merged, starts when that result exists.

When the user says how to split, do it that way.

Before a split, settle what the parts share: names, output formats, interfaces, and who writes a
file two of them need. The brief carries the goal in the user's words, that shared contract, the
files or the repository the part owns, the check that proves it, and what to return. For a separate
session it also says how far the approval reaches, quoted from the user, and that it reports back
when it is done or blocked: the result, what this session must decide, and where the result is,
written to this session and not to the user. When the parts are back, read each diff, run the one
check that covers them together, and do not repeat a check a part ran on code that has not changed.
What a subagent or session says it did is its claim until you see the evidence; report it as its
claim or not at all.

A wide search or a browser check whose output only you would read also goes to a subagent. Ask for
the answer and its evidence, and leave your conclusions out of the brief. A browser brief repeats
the data rule in [references/checks.md](references/checks.md), because no session rule reaches a
subagent.

In Amp, start the subagents of a split with `Task` in `mode: "async"`, all in one turn. In the
default mode a Claude model's calls run one after another, also when one turn makes them all. When
only their results are missing, end the turn: the next one starts when the last result is in. The
default mode is for one subagent whose answer you wait for.

## 5. Do the work

Follow the workflow file. Make the smallest change that delivers every requirement. For UI,
load `design-context` and `frontend-design` before the first UI edit. When the change alters how an
existing screen looks, save a screenshot of that screen before editing it, at the width and with the
data you will check later: that is the Before. A new screen, or a change nobody sees, has none.

## 6. Prove and review

When the build is done, read [references/checks.md](references/checks.md) and follow it; every
workflow that writes code ends there. It cleans the diff, runs the project's checks, shows the
change on the real surface, re-runs the must-not-change table, and signs off. The review, and the
check of a changed screen, come from an agent that did not write the change, because the author
finds what they expect. `external-review` names who steps in when a reviewer cannot run; reading the
diff yourself does not replace it. Skip a step only with the reason the file allows, written down.

## Tracker

Find the work's task before the first edit, as `issue-tracker` says. When an open one matches, follow
that skill at these points and no others: at the start, take the task, and once it is yours, an agent
note with the goal and done criteria (while another session holds it, make none of these writes); after
step 2, an agent note with the plan and the decisions; at the end, an agent note with the sign-off
table, then the task's last write: the question when blocked, otherwise the confirmed result with
links to this session and the pull request, Done after the merge when it finishes the task, Paused
when stages are left, In review while the pull request waits for someone else to merge it. In a
tracker without agent notes, the notes stay in the plan. Technical detail (commands, diffs, logs)
stays in the session.

## Report

Write the result per **Talking** in `using-nstack`: the state first (merged, released, or what
waits on the user), how to see the result (for UI a link to the running app, and one or two
screenshots when there is no link or the state is hard to reach in it; a video only when the user
asks or a skill delivers one, even if the client wants clips), one line on the review (who
reviewed, findings, how many confirmed and fixed, or that it did not run), decisions the user may
overturn, and anything not verified. The sign-off table goes in the plan, or in the reply only when
a requirement is `not met`.
