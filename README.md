<!--
Every picture comes twice, for a wide and a narrow column, and empty.svg hides the one that does
not fit. One <picture> cannot do both: when a visitor picks a GitHub theme by hand, GitHub drops
the width condition from its dark source, and Safari ignores the theme inside an SVG. The tags
touch because a space between them would put the hidden picture on a line of its own.
-->
<h1 align="center">
<picture><source
  media="(max-width: 1100px)" srcset="docs/assets/empty.svg"><source
  media="(prefers-color-scheme: dark)" srcset="docs/assets/header-dark.svg"><img
  src="docs/assets/header-light.svg" alt="nstack"></picture><picture><source
  media="(min-width: 1100.02px)" srcset="docs/assets/empty.svg"><source
  media="(prefers-color-scheme: dark)" srcset="docs/assets/header-phone-dark.svg"><img
  src="docs/assets/header-phone-light.svg" alt=""></picture>
</h1>

<div align="center">

Skills that take a code change from request to a proven, reviewed result.

[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

<p>
<picture><source
  media="(max-width: 1100px)" srcset="docs/assets/empty.svg"><source
  media="(prefers-color-scheme: dark)" srcset="docs/assets/agents-dark.svg"><img
  src="docs/assets/agents-light.svg" alt="Works in Amp, Claude Code, Codex, Cursor, Gemini CLI, Copilot CLI, and OpenCode"></picture><picture><source
  media="(min-width: 1100.02px)" srcset="docs/assets/empty.svg"><source
  media="(prefers-color-scheme: dark)" srcset="docs/assets/agents-phone-dark.svg"><img
  src="docs/assets/agents-phone-light.svg" alt=""></picture>
</p>

</div>

One copy of each skill works in every client that reads [Agent Skills](https://agentskills.io)
folders. Amp gets a little more: the rules can be published to a whole workspace.

## How it works

<p align="center">
<picture><source
  media="(max-width: 1100px)" srcset="docs/assets/empty.svg"><source
  media="(prefers-color-scheme: dark)" srcset="docs/assets/oneshot-dark.svg"><img
  src="docs/assets/oneshot-light.svg" alt="How oneshot works: a fix, feature, refine, refactor, perf, review, or plan request enters oneshot, which picks the workflow. Then come Requirements, with worst cases, before any code; Build, with the skills each step needs; Check, with tests, the app, and fresh eyes; and the Proven result, with each requirement signed off."></picture><picture><source
  media="(min-width: 1100.02px)" srcset="docs/assets/empty.svg"><source
  media="(prefers-color-scheme: dark)" srcset="docs/assets/oneshot-phone-dark.svg"><img
  src="docs/assets/oneshot-phone-light.svg" alt=""></picture>
</p>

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
   separate subagent that did not write the change for any screen it touches, two for a new or
   largely reworked one.
5. **Signs off every requirement** against evidence from the final commit, after an
   independent review, and only then reports.

A long task keeps its plan with ticked boxes in `.amp/in/<task>/plan.md`, so a new session picks
it up where the last one stopped.

## Install

| Client | Install | Update | Always-on rules |
| --- | --- | --- | --- |
| Claude Code | `/plugin marketplace add nk-o/nstack`, then `/plugin install nstack@nstack` | turn on auto-update for nstack in `/plugin` → Marketplaces, or run `claude plugin marketplace update nstack`, then `claude plugin update nstack@nstack` | loaded by the plugin |
| Codex | `codex plugin marketplace add nk-o/nstack`, then `codex plugin add nstack@nstack` | at every start, or `codex plugin marketplace upgrade nstack` | the line below in `~/.codex/AGENTS.md`; the plugin's hook loads them too, but Codex asks to trust it again in `/hooks` after every update |
| Copilot CLI | `copilot plugin marketplace add nk-o/nstack`, then `copilot plugin install nstack@nstack` | `copilot plugin update nstack` | loaded by the plugin; after `/compact`, ask it to load `using-nstack` again |
| Grok Build | `grok plugin marketplace add nk-o/nstack`, then `grok plugin install nstack@nstack --trust` | `grok plugin update nstack` | a file in `~/.grok/rules/` with the line below |
| Gemini CLI | `gemini extensions install https://github.com/nk-o/nstack` | `gemini extensions update nstack`, which asks before an update that changes skills | imported by the extension's `GEMINI.md` |
| Cursor | `git clone https://github.com/nk-o/nstack ~/.cursor/plugins/local/nstack`, then reload the window | `git -C ~/.cursor/plugins/local/nstack pull` | loaded by the plugin |
| Amp, whole workspace | `node amp/publish.mjs publish --push`, then set the printed text as the workspace Global AGENTS.md | publish again | published with the skills |
| Amp, one machine | `npx skills add nk-o/nstack -a amp -g` | `npx skills update -g` | the line below in `~/.config/amp/AGENTS.md` |
| OpenCode, others | `npx skills add nk-o/nstack -a <agent> -g` | `npx skills update -g` | the line below in the client's instructions file |

The line is "Load the using-nstack skill at the start of every session." Without an installer,
copy `skills/*` into the client's skills folder, such as `~/.agents/skills/` or
`~/.claude/skills/`.

A team adds its own rules and skills to an Amp workspace with
`node amp/publish.mjs publish --overlay <dir>`, where the folder holds `AGENTS.md` and
`skills/`. They come after nstack's and cannot replace a skill of the same name. It can also hold
`orb-resume.sh`, the source of the workspace's Orb Resume Script, which `check --resume-script
<file>` compares with a file holding the current Amp setting.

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

**Trackers.** `issue-tracker` finds the task a request belongs to and keeps it current in the tracker
your project uses. It has a file each for Oner, Linear, Asana, and GitHub Issues, and settles any other
from its tools. Name yours in `AGENTS.md`, such as "Tasks live in Linear, team ACME".

## How quality is measured

A change to a skill is measured, not assumed. `evals/` holds 72 cases: a small synthetic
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
