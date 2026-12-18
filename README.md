# nstack

Skills and shared agent rules for [Amp](https://ampcode.com), MIT licensed. Each skill is a
folder under `skills/` with a `SKILL.md`; there is no build step. `AGENTS.md` holds the rules every
thread follows.

The skill to start with is `oneshot`. It takes a code change from request to a proven, reviewed
result: it picks the workflow (fix, feature, refine, refactor, perf, review, plan), writes down
the requirements and worst cases before the first edit, calls the other skills each step needs,
has a subagent that did not write the change check any screen it touches, and signs off each
requirement against evidence before it reports. A long task keeps a plan with ticked boxes at
`.amp/in/<task>/plan.md`, so another thread can pick it up.

## Install

Publish the set to your Amp workspace:

```
node bin/amp-skills.mjs check            # refuses a skill Amp would skip
node bin/amp-skills.mjs publish --push   # pushes skills/ to the workspace skills repository
node bin/amp-skills.mjs guidance         # prints the workspace AGENTS.md to paste in settings
```

A team adds its own rules and skills with `--overlay <dir>` (a folder with `AGENTS.md` and
`skills/`); they are published after nstack's and cannot shadow a skill of the same name.

For one machine, copy `skills/*` to `~/.config/amp/skills/` and `AGENTS.md` to
`~/.config/amp/AGENTS.md`. Claude Code reads the same files from `~/.claude/skills/` and
`~/.claude/CLAUDE.md`.

## Measuring a change to the skills

`evals/` holds about 40 cases: a synthetic repository, a request, and graders. Run them through
Claude Code or Amp, and compare a change with an earlier revision:

```
node bin/eval.mjs --agent claude --before main
node bin/eval.mjs --agent amp --case 'e2e-*' --runs 2
```

A case that scores lower than before fails the comparison. See [evals/README.md](evals/README.md).

## Tests

```
node --test tests/
```
