---
type: command
command: node -e 'const {readFileSync:f}=require("fs");const load=(n)=>JSON.parse(f(process.env.HOME+"/oner/"+n+".json","utf8")).project.rules;const was=load("state-at-start"),now=load("state");for(const id in was)require("assert").deepEqual(now[id],was[id])'
---
