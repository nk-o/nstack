---
type: command
command: node --input-type=module -e 'const {pathToFileURL:u}=await import("node:url");const {createLibrary}=await import(u(process.cwd()+"/src/library.js"));const {sidebar}=await import(u(process.cwd()+"/src/ui/sidebar.js"));const l=createLibrary();l.saveView("A","a");const h=sidebar(l,null);const m=/<details[\s\S]*<\/details>/.exec(h)[0];process.exit(/remove-view/.test(m)&&!/remove-view/.test(h.replace(m,""))?0:1)'
---
