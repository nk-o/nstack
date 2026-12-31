# Checks every code change ends with

Run these once, in order, on the finished work. A step is skipped only with the reason this file
gives for it, written in the plan or the reply. Each result names the commit it ran on. A later
edit makes stale only the results it could change: repeat those, and not a check that passed on
code that is still the same, because the second pass tells you nothing new.

Report the work as done only when every check and review this file starts has answered. Do not
edit files a running check or review reads; collect the fixes until it returns. In Amp, run a
check you have nothing to do beside in the default mode, so its result arrives in this turn.

## 1. Clean the diff

Read the whole diff once, delegates' parts included, against `deslop`'s
[criteria](../../deslop/criteria.md). Remove narrating comments, options nothing uses, helpers
with one caller, and edits outside the requirements. A relaxed check or a behavior change is a
finding for the review, not a cleanup.

## 2. Green

Run `green-repo`. While building, run only the tests that cover what you change; the full chain
runs here, once. A failure counts as pre-existing only when it also fails on the base commit;
show that and report it rather than fix it. Commit what is uncommitted, so review starts from a
commit.

## 3. Show it on the real surface

For each requirement, produce the evidence its **Done when** named, on the surface a user or
caller touches: the request through the running app, the endpoint over HTTP, the command
through its CLI, the page through a browser. A passing unit test, a green suite, or a check
from before this request is not this. Then:

- Re-run the must-not-change table on the new head and show base against new, one row per
  input. Every difference is either a requirement or a regression to fix.
- Run the worst cases picked before the code (`break-it`), and the `model-check` properties
  for states, timers, retries, or two writers. When step 4 runs, the cases on a screen are
  rendered and judged there, so do not capture them here too.
- A wire format, a stored column another service reads, or a pinned library's internals:
  `blast-radius` on that path.
- A migration or stored shape: [production.md](production.md).
- A perf change: the measurement table from the perf workflow.

## 4. Independent check for screens

When the diff touches anything a screen renders (markup, styles, copy, a component, or data a
screen shows), a subagent that did not write the change checks it. Skipping needs the
list of changed files that shows no screen changed; "I checked it myself" is not a skip. The one
exception is a change of text alone on `oneshot`'s short path, which your own capture covers. Brief
it with: the requirements, the worst cases, how to start the app, the widths (desktop and
phone, plus any the user named), the Before captures and the file `details.mjs --save` wrote if there
are any, your last `details.mjs` report and sheet when no edit came after them, the original's
address when the task copies or ports a design, the base commit to open beside the change where an
existing screen must stay as it was, every page that renders the changed component, and this data
rule:

> On a page that lists customers, orders, or other people's records, read only what the check
> needs: hrefs or a URL pattern with the ids masked, a field through its exact selector, or a
> boolean when the check only asks whether a field is filled. Treat accessible names, titles,
> and other row attributes as personal data. Run `details.mjs` there with `--private`.

It covers every case and state the diff reaches and judges each against step 4 of `break-it`'s
[UI reference](../../break-it/references/ui.md). What the page can tell, such as sizes, text, links,
and focus, it reads from the page; hover, focus, and peers come from `design-review`'s
`details.mjs`. It rules on the lines of your report itself, and runs the script only for the widths,
themes, and states that report lacks. At each width, and again with each dialog or menu open, it
measures that the page, the open layer, and every control fit the viewport, and that everything
reachable at the wider width is still reachable. Pictures are for how things look: the viewport as a
user sees it, with up to four phone captures at 1x side by side on one sheet, so one look covers them.

It returns `Approve` or `Not approve`, each case with its capture or its measured value, and runs
`design-review` on the captures and step 4 of `design-context` on every reworked element. It does
not see your conclusions. This is the `design-review` run that `frontend-design` and `refine` ask for, so do
not run another. After your fixes, the same subagent looks only at the failed cases and at what
the fixes touch, at most twice. When a fix from the review in step 5 later changes what a screen
shows, it looks at that part once more.

**A new or largely reworked screen gets a second check.** That is a new page, panel, or dialog, or a
rework of a whole page or of several controls. An edit to one control, its text, or its style is
checked once, also when many pages use it. Give a second subagent the same brief without the worst
cases and the Before captures, and do not tell either about the other. Run the two at once only when
each has its own copy of the app and its data; otherwise run them one after the other from the same
starting data. The second one uses the result the way its user would and chooses its own cases, data,
and widths: an undo, a refused save, a second click, the keyboard, a slow answer, a thumb on a phone,
real names, and whatever beside the change could be disturbed. It takes no screenshots, opens no
images, and runs no `design-review`: it reads sizes, positions, colors, and what covers what from the
page. It returns `Approve` or `Not approve`, and for each defect the steps, what happens with the
value it read, what should happen, and whether the version before does the same. The two find mostly
different defects, so rule on both lists before you fix. Each subagent then rechecks its own failed
cases and what the fixes touch, within the same limit.

The author's own screenshots do not replace either check: the author checks what they expect to see.

## 5. Review

Every code change gets `external-review`: one round on the whole change by the reviewer that skill
picks, or by two at once when it asks for two, briefed with the diff, the requirements, and the
must-not-change table, without your conclusions. The skill also says who steps in when a reviewer
cannot run or the user has only one provider, how to rule on the findings, and when another round
runs. The first round always runs, and the merge waits for it. When no other round does, write
`round two: skip, <why>`.

After the fixes and before another round, re-run steps 2 and 3 on what they touch, and retake any
capture they change.

## 6. Sign off every requirement

Before the report, reread the user's words and the requirements list. Write a table with one
row per requirement: the requirement, the evidence (command output, test name, capture, or
measurement) and the commit it ran on, and `met` or `not met`. A requirement nothing shows is
`not met`, and the report says so.

Then list every change a user would notice that no requirement, review finding, or `decided:`
line explains, such as a layout that spread to another page or an effect redone another way.
Revert each one, or give its reason as a `decided:` line. A duplicate `design-context` brought
in belongs to the change.

When an independent screen check still says `Not approve`, the work is not done: report the
failing cases with their captures or measured values and what the user must accept or decide.
