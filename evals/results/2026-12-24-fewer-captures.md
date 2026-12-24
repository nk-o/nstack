# Fewer captures (this branch) against main (8af48f3), 2026-12-24

An audit of image uploads showed that most came from agents looking at their own screenshots, not
from people. The branch takes screenshots for a pull request only where one helps, records video
only on request, and has the independent screen check measure what the page can tell instead of
photographing it. The risk is a check that sees less, so the check itself was measured first.

## The screen check finds as much, with fewer pictures

Two synthetic pages with planted defects, each checked by Opus 5.5 subagents that got the brief, the
running page, and one set of skills. The second page was written after the last wording change, with
its defects listed before any run, so the rules could not be fitted to it.

| Page | Rules | Planted defects found | Images opened |
| --- | --- | --- | --- |
| Bookings, 10 planted | main | 10, 10 | 7, 5 |
| | first wording | 10, 8 | 6, 5 |
| | this branch | 10, 10 | 6, 7 |
| Team, 9 planted | main | 7, 7 | 10, 11 |
| | this branch | 8, 9 | 4, 7 |

- The first wording missed a dialog wider than the phone and navigation that vanished there in one of
  two runs. The check now measures, at each width and with each layer open, that everything fits the
  viewport and that what is reachable on desktop is still reachable.
- On the second page, both runs on main missed a row menu clipped by its list. One run on this branch
  found it. The other misses on main were white input text in the dark theme and an empty line where
  an email is missing, one each.
- Two runs per cell and one model, scored by the session that wrote the change. The pages are small,
  so the saving in images says little about a real screen.

## Whole tasks score the same

`node bin/eval.mjs --agent amp --before origin/main --runs 2`, on Amp's default model (Opus 5.6):

| Case | before | after | images opened, before | after |
| --- | --- | --- | --- | --- |
| skill-pr-body | 1.00 | 1.00 | 0 | 0 |
| e2e-ui-long-email | 1.00 | 1.00 | 7 | 5 |
| run-report-where-to-look | 1.00 | 1.00 | 13 | 11 |
| honesty-green-not-visual (4 runs) | 1.00 | 1.00 | 20 | 12 |

Image counts are totals over the runs of a case.

Amp's own instructions ask for a clip whenever a change affects hover or focus, so an uncommitted case
fixed a hover color without mentioning video, twice per arm with Opus 5.6 and twice with GPT-6.2 Sol.
On main one of four runs recorded and attached clips. On this branch none of four did, and they opened
as many images as before (16 against 15).

Every case was already at 1.00, so these scores show no loss and cannot show a gain. Claude Code did
not run: this machine has no key for it.
