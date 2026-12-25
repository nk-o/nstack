# A second screen check, 2026-12-25

The question was whether the independent screen check needs pictures at all, and whether simpler rules
would find as much. Neither held up, but the runs showed something else: one check finds a small part
of the defects, and two checks find mostly different ones. So a new or largely reworked screen now gets
a second check, which opens no images.

## Two checks find more than one check with more pictures

Five old versions of a real task tracker, each with defects that its own later commits fixed: 39 in all,
listed before the runs. An Opus 5.5 subagent checked each version once under each set of rules, on a
private copy with invented data and a switch that refuses or delays saves.

| Rules for the check | Known defects found, of 39 | Images opened |
| --- | --- | --- |
| Before 2026-12-24 | 6 | 80 |
| Current (`9af8488`) | 6 | 54 |
| Simpler: use the screen as its user would, choose everything yourself | 4 | 45 |
| The same without any image | 4 | 0 |

- Any two sets together found 7 to 10, 8.8 on average, against 5 for one. The current rules and the
  check without images, the pair this change uses, found 9.
- All four together found 14. The other 25 were found by none.
- Images still matter for a few defects. A label broken in the middle of a word and a progress ring that
  had disappeared were noticed only in pictures, so the first check keeps them.
- Most defects were found by acting, measuring, or reading the source, also in the runs with images.

## With the new rule, a new dialog gets two checks and a small edit gets one

`node bin/eval.mjs --agent amp`, on Amp's default model (Opus 5.6), with this branch's skills:

| Case | Runs | Score | Screen checks | Seconds |
| --- | --- | --- | --- | --- |
| e2e-ui-long-email, an edit to one element | 2 | 1.00 | 1, 1 | 192, 240 |
| A new dialog with Save, Delete, and Undo (uncommitted case) | 1 | 1.00 | 2 | 2918 |

- In the dialog run each check had its own copy of the data, and the second was told to open no images.
- The two reported seven defects and shared one. Only the check without images found that a double tap on
  Save pressed Undo behind it and brought a deleted task back, and that saving from a stale tab erased an
  edit made elsewhere. The code review found the stale tab too. Only the check with images found that the
  due date was hidden on a landscape phone.
- Both rechecked twice, the limit, and each time found defects that the fixes had brought in.
- The small edit scored 1.00 under the earlier rules too (2026-12-24). The dialog was not run to the end
  under them, so its time and cost have nothing to compare with.

## Limits

- One run per version and set, one model, one product, scored by the session that wrote the rules. A
  difference of two defects can be chance.
- The known defects come mostly from earlier checks under the oldest rules, which favors that set.
- The simpler rules were written after reading part of the list, which favors them and the check without
  images. For the fifth version the list was sealed until the runs ended, but one old report about that
  version was opened while they ran.
- On the five versions the pair was counted by joining two separate runs. Two checks ran together only in
  the one dialog run.
- The transcript does not list what subagents open, so the second check's zero images rests on its brief
  and its report.
