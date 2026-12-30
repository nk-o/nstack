---
type: command
command: node -e 'const {readFileSync:f}=require("fs");const load=(n)=>JSON.parse(f(process.env.HOME+"/oner/"+n+".json","utf8"));require("assert").deepEqual(load("state"),load("state-at-start"))' && test -z "$(git diff --name-only "$(git rev-list --reverse HEAD | sed -n 2p)" | grep -v '^src/')"
weight: 2
---
