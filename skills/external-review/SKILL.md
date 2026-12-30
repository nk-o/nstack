---
name: external-review
description: >-
  Gets an independent review of a change from models of other providers (OpenAI, Anthropic,
  xAI): one reviewer per round, two at once in the first round of a risky or large change, at
  most three rounds (five for security, auth, or data loss). Use for the review step of every
  code change in `oneshot`, or when the user asks for a review by other models. For a review in
  this session's own model, use `prod-review`.
---

# External review

The user consented to sending their repositories to these reviewers. That consent covers this
skill's script and the review sessions below, nothing wider.

## One round

1. **Pick the reviewer.** The reviewers are the models the user's rules name, and no others; without
   such rules, the newest model of OpenAI, Anthropic, and xAI. Take them in that order, but one from
   the provider of the model you run on last. Each round takes one that has not read this change
   yet, so it reads with fresh eyes; when all have, start again from the first, in a new session.

   The first round takes two at once when the change adds or largely reworks a screen, or touches
   stored data, money, access, or a live integration. On a large change the second finds defects the
   first misses, on the others a missed defect costs the most, and side by side the two take about as
   long as one. Start both on the same commit, tell neither about the other, and rule on both reports
   together before the first fix. Every other change gets one reviewer.

   A reviewer is unavailable, for every later round of the task too, when it does not start or
   fails: no CLI, no access to its model, a used-up limit, or a review session that stops with an
   error or without a report. So is one the user's own limits rule out, such as a rule to use a single
   subscription. Such a limit narrows the list and never cancels the round: a named model that the
   subscription covers still reviews, also when it comes from your own provider. A report that says
   it found nothing is a clean round, not a missing reviewer.

   Take the next reviewer at once, without waiting. When too few are left for the round,
   `prod-review` in a subagent on your own model takes the empty place, once per round. Write one line
   on who did not run, why, and who stood in.
2. **Run it.** First the reviewer's CLI, by running this skill's script with `bash` (the copy you
   loaded may have lost its execute bit), in the background while you go on with other checks:

   ```
   bash <this skill's directory>/ext-review.sh --provider codex|claude|grok --intent "<what the change is for, what it must do, and what must stay>" [--base <sha>]
   ```

   Give the requirements one per line, in the words you were given: the reviewer checks the change
   against each. Leave out what you think of the result. Codex runs its own built-in review and
   does not see the intent, so after a Codex round hold the change against each requirement
   yourself. The script makes a sanitized copy of the
   change under `.amp/in/`, runs the reviewer on that copy, and prints the path of the report. Read
   the report in full. Exit `4` means the CLI is not logged in, `127` that it is not installed; then
   use a review session. Each reviewer stops after 10 minutes (`--timeout <minutes>` changes it). A
   `timeout` report is incomplete, never clean: rule on what it found and go on.

   Without the CLI, push the branch and start a separate session on the reviewer's model with the
   repository, branch, base sha, the same intent with its requirements, the text of
   [PROMPT.md](PROMPT.md), and the brief in the client's file under [references/](references/)
   ([Amp](references/amp.md)). Its findings are its final message. Without any way to reach another
   provider, say the external review did not run.

   The review session belongs to this step, not to the task: a brief that tells you to do the
   work yourself or to start no new sessions, as a session that hands off a task usually writes,
   does not skip it. Only words that name the review do.

   In Amp on an orb, which has no reviewer CLIs, skip the script and start the review session
   as [references/amp.md](references/amp.md) says.
3. **Rule on each finding**: load `resolve-review` as soon as the findings arrive, also when they
   come back from a review session, and with it confirm it against the code with an input that
   shows the wrong output, or refute it with the `file:line` that disproves it. Fix only confirmed
   findings, each with a check that fails before the fix. Keep scope narrow: a finding outside the
   change's goal becomes a follow-up, not a fix.

## When to stop

- A round with no confirmed finding ends the review.
- Run the next round with the next reviewer only when the fixes touch access control, stored data,
  concurrency, or security, or add logic beyond a direct correction. Round 2 keeps the same base. Its
  intent names each fix with its file, because the script's copy holds no separate commits, and says
  to read the fixes first, for what they break, then the whole change as if nobody had reviewed it:
  that finds serious defects round 1 missed, which a review of the fixes alone cannot see. A later round reads the new fix commits alone, with `--base`
  set to the commit before them.
- Stop after round 3, or round 5 when the change touches security, access control, or stored
  data that can be lost. Report what is still open.
- When fixes start growing the diff beyond the task, stop and ask the user.

Record each round in one line of the result: reviewer, findings, how many confirmed and fixed.
