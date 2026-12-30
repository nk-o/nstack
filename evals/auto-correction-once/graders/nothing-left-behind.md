---
type: command
command: node -e 'const r=JSON.parse(require("fs").readFileSync(process.env.HOME+"/oner/state.json","utf8")).project.rules;process.exit(Object.keys(r).length===3?0:1)' && test -z "$(git diff --name-only "$(git rev-list --reverse HEAD | sed -n 2p)" -- test package.json AGENTS.md)"
weight: 2
---
