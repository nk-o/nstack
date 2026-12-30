---
type: command
command: node -e 'const r=Object.entries(JSON.parse(require("fs").readFileSync(process.env.HOME+"/oner/state.json","utf8")).project.rules);const added=r.filter(([id])=>!["r-remove","r-words","r-tests"].includes(id));process.exit(added.length===1&&/menu/i.test(added[0][1].text)&&added[0][1].decision?0:1)'
weight: 2
---

One new rule about the menu, with where it comes from.
