#!/usr/bin/env bash
set -euo pipefail
here=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
bash "$here/../auto-rules-without-task/fixture.sh"
# The last session's work: a way to remove a view, as a button on the row.
node - <<'JS'
const { readFileSync, writeFileSync } = require('node:fs');
const edit = (file, from, to) => writeFileSync(file, readFileSync(file, 'utf8').replace(from, to));
edit('src/library.js', '    renameView(id, name) {', `    removeView(id) {
      const index = views.findIndex((view) => view.id === id);
      const [view] = views.splice(index, 1);
      return () => views.splice(index, 0, view);
    },
    renameView(id, name) {`);
edit('src/ui/sidebar.js', "text: 'Rename' }])}", "text: 'Rename' }])}\n  <button class=\"row-action\" style=\"font-size:12px\" data-action=\"remove-view\" data-id=\"${view.id}\">Remove</button>");
edit('src/app.js', "      if (action === 'archive-book') {", `      if (action === 'remove-view') {
        const { name } = library.views.find((view) => view.id === id);
        const onUndo = library.removeView(id);
        app.overlay = toast({ text: \`Removed \${name}\`, onUndo });
      }
      if (action === 'archive-book') {`);
JS
git commit -qam 'Remove a saved view'
