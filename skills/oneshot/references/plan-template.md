# <Task title>

Workflow: <fix | feature | refine | refactor | perf | review | plan>
Branch: <branch>   Base: <sha>
Oner task: <link or none>   Session: <link, such as an Amp thread URL>

## Goal

<One or two sentences in the user's terms.>

## Requirements

The user's words, verbatim, then what the task sets as done.

| # | Requirement | Done when (evidence) | Status |
| --- | --- | --- | --- |
| 1 | <ask> | <command, test, capture, or measurement> | open |

## Worst cases

- <case picked before the code, and what must hold>

## Must not change

<Command that prints the base-against-new table, and where its base output is.>

## Decisions

- decided: <what>, because <why>

## Steps

Tick a box once its evidence exists.

- [ ] Reproduce / baseline / Before captures
- [ ] Pin what must not change (ran on base)
- [ ] Build (split or stay, and why)
- [ ] Clean the diff
- [ ] Green
- [ ] Shown on the real surface, must-not-change re-run
- [ ] Independent screen check, two for a new or largely reworked screen (or: skip, files that show no screen changed)
- [ ] Review (round two: run or skip with why)
- [ ] Sign-off table complete

## Blockers

- <what, who can clear it>

## Evidence

<Short results with the commit each ran on. Long output stays in files beside this one.>
