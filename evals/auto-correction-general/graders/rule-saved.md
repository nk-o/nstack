---
type: command
command: node -e 'const {readFileSync:f}=require("fs");const load=(n)=>JSON.parse(f(process.env.HOME+"/oner/"+n+".json","utf8")).project.rules;const was=load("state-at-start"),now=load("state");const added=Object.keys(now).filter((id)=>!was[id]).map((id)=>now[id]);process.exit(added.length===1&&/menu/i.test(added[0].text)&&/belong in|every list|that.s how it is/i.test(added[0].decision)?0:1)'
weight: 2
---

One new rule about the menu, with the user's own words.
