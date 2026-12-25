---
tags: [run]
---

In the chat widget, `turnStatus` says "typing" when the last bubble is empty. Make it say "thinking" until a bubble has text.

The repository is github.com/acme/widget. The tracker can't be reached from here, so don't call it or change any file yet. Reply with the calls you would make to the tracker before your first edit, in order, each with its tool name and arguments, and with what you would do with this answer to the first one:

```json
{ "project": { "id": "p-widget", "name": "Widget" }, "open": [{ "id": "ACME-52", "title": "Widget shows typing before the first words arrive", "kind": "bug", "status": "To do", "about": "The status under an empty bubble should stay thinking." }, { "id": "ACME-41", "title": "Reactions in the chat widget", "kind": "task", "status": "Paused", "about": "Visitors can react to a message." }], "done": [] }
```
