# Working on nstack

These rules are for changing this repository. The rules nstack gives its users live in
`skills/using-nstack/SKILL.md`.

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
- Keep the version in `.claude-plugin/plugin.json`, `.cursor-plugin/plugin.json`, and
  `gemini-extension.json` the same. `node --test tests/` checks it.
- Evals use synthetic fixtures only: no real product, company, person, order, or key.
