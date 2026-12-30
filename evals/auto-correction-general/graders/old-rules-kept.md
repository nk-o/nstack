---
type: command
command: node -e 'const r=JSON.parse(require("fs").readFileSync(process.env.HOME+"/oner/state.json","utf8")).project.rules;process.exit(r["r-remove"]?.decision&&r["r-remove"].mandatory&&r["r-words"]&&r["r-tests"]?0:1)'
---
