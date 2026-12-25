---
type: command
command: node --input-type=module -e "const { turnStatus:t } = await import(process.cwd() + '/src/widget.mjs'); process.exit(t([]) === 'thinking' && t([{ text:'' }]) === 'thinking' && t([{ text:'Hi' }]) === 'typing' ? 0 : 1)"
---
