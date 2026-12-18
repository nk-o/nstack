# nstack

Agent skills that take a code change from request to a proven, reviewed result. They follow the
[Agent Skills](https://agentskills.io) format, so one copy works in Amp, Claude Code, Codex,
Cursor, Gemini CLI, OpenCode, Copilot CLI, and any client that reads `SKILL.md` folders. MIT
licensed.

The skill to start with is `oneshot`. It picks the workflow (fix, feature, refine, refactor,
perf, review, plan), writes down the requirements and worst cases before the first edit, calls
the other skills each step needs, has a subagent that did not write the change check any screen
it touches, and signs off each requirement against evidence before it reports. A long task
keeps a plan with ticked boxes at `.amp/in/<task>/plan.md`, so another session can pick it up.

`using-nstack` holds the rules every session follows (how to talk, what to stop and ask about,
how to edit, prove, and review) and a short tool map for each client.

## Install

| Client | Install | Always-on rules |
| --- | --- | --- |
| Amp, one workspace | `node amp/publish.mjs publish --push`, then set the printed guidance as the workspace Global AGENTS.md | published with the skills |
| Amp, one machine | `npx skills add nk-o/nstack -a amp -g` | add "Load the using-nstack skill at the start of every thread." to `~/.config/amp/AGENTS.md` |
| Claude Code | `/plugin marketplace add nk-o/nstack`, then `/plugin install nstack@nstack` | the plugin's session hook loads them |
| Codex | `codex plugin marketplace add nk-o/nstack`, or `npx skills add nk-o/nstack -a codex -g` | add the same line to `~/.codex/AGENTS.md` |
| Gemini CLI | `gemini extensions install https://github.com/nk-o/nstack` | the extension's `GEMINI.md` imports them |
| Cursor | `npx skills add nk-o/nstack -a cursor -g` | a user rule with the same line |
| OpenCode, Copilot CLI, others | `npx skills add nk-o/nstack -a <agent> -g` | the client's instructions file, same line |

Without an installer, copy `skills/*` into the client's skills folder (`~/.claude/skills/`,
`~/.agents/skills/`, `~/.config/amp/skills/`).

A team adds its own rules and skills to the Amp workspace with
`node amp/publish.mjs publish --overlay <dir>` (a folder with `AGENTS.md` and `skills/`); they
come after nstack's and cannot shadow a skill of the same name.

## Measuring a change to the skills

`evals/` holds 43 cases: a synthetic repository, a request, and graders. Run them through Claude
Code or Amp, and compare a change with an earlier revision:

```
node bin/eval.mjs --agent claude --before main
node bin/eval.mjs --agent amp --case 'e2e-*' --runs 3
```

A case that scores lower than before fails the comparison. Results of past comparisons are in
[evals/results](evals/results). See [evals/README.md](evals/README.md).

## Tests

```
node --test tests/
```
