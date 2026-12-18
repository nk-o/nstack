# nstack

Agent skills that take a code change from request to a proven, reviewed result. One copy works
in Amp, Claude Code, Codex, Cursor, Gemini CLI, OpenCode, and any client that reads
[Agent Skills](https://agentskills.io) folders. MIT licensed.

## How it works

Ask for a change in plain words. The `oneshot` skill takes it from there:

1. **Picks the workflow.** Fix, feature, refine, refactor, perf, review, or plan, each with its
   own steps.
2. **Writes down what done means before the first edit.** Every requirement in your words, the
   evidence that will show it, the worst inputs it must survive, and what existing users rely on
   that must not change.
3. **Does the work** with the skills each step needs: `diagnose` for a bug, `break-it` for worst
   cases, `frontend-design` for a screen.
4. **Proves it on the real product.** The project's checks, the change shown where a user
   touches it, a measurement before and after for speed, a scratch run for a migration, and a
   separate subagent that did not write the change for any screen it touches.
5. **Signs off every requirement** against evidence from the final commit, after an
   independent review, and only then reports.

A long task keeps its plan with ticked boxes in `.amp/in/<task>/plan.md`, so a new session picks
it up where the last one stopped.

## Install

| Client | Install | Always-on rules |
| --- | --- | --- |
| Amp, whole workspace | `node amp/publish.mjs publish --push`, then set the printed text as the workspace Global AGENTS.md | published with the skills |
| Amp, one machine | `npx skills add nk-o/nstack -a amp -g` | add "Load the using-nstack skill at the start of every thread." to `~/.config/amp/AGENTS.md` |
| Claude Code | `/plugin marketplace add nk-o/nstack`, then `/plugin install nstack@nstack` | loaded by the plugin at session start |
| Codex | `codex plugin marketplace add nk-o/nstack`, or `npx skills add nk-o/nstack -a codex -g` | add the same line to `~/.codex/AGENTS.md` |
| Gemini CLI | `gemini extensions install https://github.com/nk-o/nstack` | imported by the extension's `GEMINI.md` |
| Cursor | `npx skills add nk-o/nstack -a cursor -g` | a user rule with the same line |
| OpenCode, Copilot CLI, others | `npx skills add nk-o/nstack -a <agent> -g` | the same line in the client's instructions file |

Without an installer, copy `skills/*` into the client's skills folder, such as
`~/.agents/skills/` or `~/.claude/skills/`.

A team adds its own rules and skills to an Amp workspace with
`node amp/publish.mjs publish --overlay <dir>`, where the folder holds `AGENTS.md` and
`skills/`. They come after nstack's and cannot replace a skill of the same name.

## Skills

**Start here.** `oneshot` runs a change end to end. `using-nstack` holds the rules every session
follows (how to report, which decisions to stop and ask about, how to edit and prove) and the
tool names for each client.

**Plan.** `brainstorm` weighs ways to build an idea against the code. `spec` turns a settled
idea into a staged plan, and `implement` builds it. `grilling` questions a plan until its weak
points show. `codebase-design` names where a module's seams should go.

**Find and fix.** `diagnose` finds the cause of a bug with a command that fails on it.
`green-repo` makes the project's own checks pass.

**Prove.** `break-it` runs a change against the worst realistic inputs. `model-check` tries every
order of events on code with states, timers, or concurrent writers. `blast-radius` finds what a
change breaks outside its diff.

**Review.** `prod-review` reviews by what the code will do in production. `external-review` asks
models from other providers. `resolve-review` sorts real findings from wrong ones and fixes the
real ones.

**Design and UI.** `design-context` reads the product's visual system. `frontend-design` builds a
screen that fits it, `refine` polishes one that works, and `prototype` builds variants to compare.
`design-review`, `improve-ui`, `motion-design`, and `figma-design` check and improve screens,
motion, and Figma files.

**Ship.** `commit-message` and `pr` write for the people who read them. `pr-wait` watches a pull
request only while something on it is pending. `stale-pr` revives or retires an old one.
`changelog` keeps what users would notice.

**Clean up and learn.** `deslop` removes code and tests that do nothing. `improve-code` sweeps a
repository for what is worth changing. `reflect` turns a session's mistakes into rules for the
next one.

**Docs and writing.** `docs` writes and maintains help articles. `humanizer` edits long-form copy
so it reads like a person wrote it.

**Machines and trackers.** `worktree`, `worktree-setup`, and `dev-tidy` manage worktrees, ports,
and leftovers on a shared machine. `issue-tracker` keeps an Oner task current.

## How quality is measured

A change to a skill is measured, not assumed. `evals/` holds 43 cases: a small synthetic
repository, a request a user would type, and graders that check what the agent did, such as
whether the fix kept another caller working or whether the report claimed a check it never ran.
The runner gives each run a fresh home with only the skills under test, runs Claude Code, Amp,
or Codex, and compares the scores with an earlier revision:

```
node bin/eval.mjs --agent claude --before main --runs 3
node bin/eval.mjs --agent amp --case 'e2e-*'
```

A case that scores lower than before fails the comparison. When `oneshot` replaced the earlier
`done` skill, the mean score rose from 0.75 to 0.82 on Claude Code and from 0.82 to 0.85 on Amp,
three runs per case. Every comparison is in [evals/results](evals/results).

## Origin and license

nstack grew out of the skills the [Oner](https://github.com/nk-o/oner) project used for its own
agents, rewritten so they no longer depend on Oner's dispatcher or on one client. MIT licensed;
see [LICENSE](LICENSE). Some skills adapt work by others, such as `prototype`, `refine`,
`motion-design`, and `pr-wait`; each credits its sources and keeps their licenses in its own
folder.
