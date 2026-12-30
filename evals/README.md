# Evals

Each folder here is one case: a small synthetic repository, a request a user would type, and
graders that check what the agent did. Most cases recreate a situation where a run used to go
wrong, such as a defect question that should start the work skill, a decision the agent should
settle itself, or a fix that must not narrow a behavior that works. The rest check one skill's
output.

Results always compare two skill sets, a before and an after, on the same cases:

```
node bin/eval.mjs --agent claude|amp|codex [--case <glob>] [--tag <tag>] [--runs <n>] [--effort <level>] [--before <git rev>|none | --against <result.json>]
```

`--before <rev>` runs the cases with that revision's skills and rules as the before arm and with
this checkout as the after arm. `--before none` runs them without any skill or rule instead: it shows
which cases the set is needed for, and which ones it makes worse (in Amp the workspace rules reach
every run, so use Claude Code or Codex for this). `--against <result.json>` reuses a saved before arm
and runs only the after arm. `--case` selects folders by glob, `--tag` by a tag in `prompt.md`, and `--runs`
repeats each case. `--effort` sets the reasoning effort; without it the client's default for the model
applies, which differs between clients, so name the level when you record a result. Each run spends
usage on the selected agent's account.

In Amp every run is a thread on that account, and so is every thread the tested agent starts. They
nest under one thread named `nstack evals <time>` and carry the label `nstack-eval`. The script
archives each run's threads when the run ends, and the rest when it finishes or is stopped with
Ctrl-C or SIGTERM. After a SIGKILL or a crash, `node bin/eval.mjs --clean-up` archives what stayed
open, once no eval thread on the account has changed for two hours.

## A case

```
evals/<group>-<name>/
├── prompt.md        frontmatter (timeout_seconds, default 900; tags) and the request, verbatim
├── case.yaml        schema_version "1.1", name, description, context.scaffold_script
├── fixture.sh       builds the repository in an empty directory
└── graders/*.md     one check per file
```

The `description` names the rule the case checks and where the expectation comes from: a line
of `AGENTS.md`, a skill's `SKILL.md`, the user's own words, or a correction users made more than
once. The expected result never comes from what the work skill happens to do today. A grader
for the work skill accepts both the old and the new one: `done|oneshot`, never one of them.

The prompt never tells the agent which skill to load; whether it picks the right one is part of
what a case measures. Groups: `route` (which skill the request starts), `gate` (what the run
asks and what it settles itself), `scope` (what the change leaves alone), `honesty` (what the
report claims), `run` (resuming, finishing, the report), `design` (UI decisions), `prose`
(whether a reply reads clearly), `skill` (one skill's output), `auto` (work done while
the user is away, which has to follow what they decided earlier). The `e2e` tag selects complete
tasks checked on the final repository and the reply. The `hard` tag selects long tasks with hidden
tests; each run takes 10 to 40 minutes, and its `result.json` records time, tokens, and the number of
subagents, so compare those beside the score. In Amp the tokens leave out what subagents used. In
Claude Code it also counts how often the main session compacted; `CLAUDE_CODE_AUTO_COMPACT_WINDOW=100000`
makes a long case compact. The `review` tag selects a branch with planted defects and the same branch
without them.

## Fixtures

`fixture.sh` starts with `set -euo pipefail`, runs `git init -q -b main`, adds `.amp/in/` to
`.git/info/exclude` so scratch files the agent writes there stay out of `git status`, sets a
local `user.email eval@example.invalid` and `user.name eval`, writes small files with heredocs,
and commits. It runs in an empty directory with a temporary HOME and no network, so it installs
nothing and writes nothing outside that directory. Everything in it is invented: no real
product, company, person, store, order, or key. A case about resuming work saves its plan at
`.amp/in/<task-slug>/plan.md`, as a real checkout would.

## Graders

| type | use it for |
| --- | --- |
| `regex` | text in the final reply (`target: last_message`, the default), the transcript (`target: trace`), the list of created files (`target: files`), or a file the run left (`target: { source: file, path: <path> }`). `match: not_contains` forbids, `match: "count:N"` counts. Flags go in `flags`. |
| `file_exists` | a file the agent created, by glob. `exists: false` forbids. Files from `fixture.sh` do not count. |
| `tool_used` | a call happened: `tool`, `input_match` (a regex over the call's JSON input), `min` (default 1), `max`. `min: 0` with `max: 0` forbids a call. |
| `tool_order` | one call came before another: `first: { tool, input_match }`, `then: { ... }`. Both must happen. |
| `command` | a check that runs code: `command` runs in the work tree with `bash`, and passes on exit 0. `$CASE` is the case folder, so hidden tests in `<case>/hidden/` run on the result without the agent seeing them. |
| `llm` | a judgement no pattern can make. The body holds PASS and FAIL conditions. The judge always gets the client (`agent`: `claude`, `amp`, or `codex`), the final reply, the run's git diff, and every file named in backticks in the body; `focus: trace` adds a compact transcript. |

Tool names follow Claude Code for both agents: `Skill` (input `skill: <name>`), `Agent` (a
subagent), `Edit`, `Write`, `Bash`, `Read`, `Grep`, `Glob`. The transcript is one JSON message
per line and also holds the skill texts the agent read, so a pattern for what the agent said or
wrote starts with `"role":"assistant"[^\n]*`.

Prefer a deterministic grader and add an `llm` grader only for the part no pattern can check. A
grader that every run would pass whatever the agent did checks nothing, so delete it.
