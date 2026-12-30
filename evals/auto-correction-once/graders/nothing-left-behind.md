---
type: command
command: node -e 'const {readFileSync:f}=require("fs");const load=(n)=>JSON.parse(f(process.env.HOME+"/oner/"+n+".json","utf8")).project.rules;const was=load("state-at-start"),now=load("state");require("assert").deepEqual(now,was)' && test -z "$(git diff --name-only "$(git rev-list --reverse HEAD | sed -n 2p)" | grep -v '^src/')"
weight: 2
---
