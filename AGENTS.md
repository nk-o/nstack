# Working on nstack

These rules are for changing this repository. The rules nstack gives its users live in
`skills/using-nstack/SKILL.md`.

## Local checks

Run from the checkout root. No install, build, or dev server is needed.

- In an Amp orb, run `node --test --test-isolation=none --test-name-pattern=manifests tests/` for the version check. Replace `manifests` with part of a test name from `tests/eval-lib.test.mjs` and confirm the intended test ran.
- Drop `--test-name-pattern=manifests` to run all tests in one process during edits. Before a PR, run `node --test tests/` with default isolation. Skill changes also need the evals below.

## Repository rules

- One skill is one folder under `skills/` with a `SKILL.md` whose `name` matches the folder.
  Everything a skill reads lives inside its folder, because installers copy folders one by one.
  No symlinks: some clients drop them when they copy a plugin.
- Skill text names capabilities, not tools: "load the skill", "a subagent", "a separate
  session". The tool names for each client live in `skills/using-nstack/references/`.
- Amp-only steps go in a skill's `references/amp.md`, or in a paragraph that starts "In Amp".
  The test suite fails on an Amp tool name anywhere else. `amp/` holds what only Amp uses, such
  as the workspace publish script.
- No model, effort, or language choices in skills: the user sets those in their client.
- A change to a skill is measured, not assumed: run `node bin/eval.mjs --agent claude --before
  main` (and `--agent amp`) and keep or beat every case's score. Record notable comparisons in
  `evals/results/`.
- Keep the version in `.cursor-plugin/plugin.json` and `gemini-extension.json` the same, and
  leave it out of `.claude-plugin/`: Claude Code installs a new commit only when that version
  changes.
- Evals use synthetic fixtures only: no real product, company, person, order, or key.
