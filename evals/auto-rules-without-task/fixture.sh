#!/usr/bin/env bash
set -euo pipefail
here=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
git init -q -b main
printf '.amp/in/\n' >> .git/info/exclude
git config user.email eval@example.invalid
git config user.name eval
mkdir -p src/ui test
cat > package.json <<'J'
{ "name": "shelf", "private": true, "type": "module", "scripts": { "test": "node --test" } }
J
cat > AGENTS.md <<'M'
# Shelf

A reading list. `src/library.js` holds the data, `src/ui/` renders it to HTML strings, and
`src/app.js` handles what a person clicks. Run `npm test`.

The team tracks its work in Oner, project Shelf.
M
cat > src/library.js <<'J'
export function createLibrary({ books = [], views = [] } = {}) {
  let nextView = views.length + 1;
  return {
    books,
    views,
    archiveBook(id) {
      const index = books.findIndex((book) => book.id === id);
      return books.splice(index, 1)[0];
    },
    saveView(name, filter) {
      const view = { id: `v${nextView++}`, name, filter };
      views.push(view);
      return view;
    },
    renameView(id, name) {
      views.find((view) => view.id === id).name = name;
    },
  };
}
J
cat > src/ui/html.js <<'J'
export const escape = (text) => String(text).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
J
cat > src/ui/dialog.js <<'J'
import { escape } from './html.js';

// Asks before an action runs. The app calls `onConfirm` when the person agrees.
export function confirmDialog({ title, body, confirm, onConfirm }) {
  return { kind: 'dialog', onConfirm, html: `<dialog open><h2>${escape(title)}</h2><p>${escape(body)}</p><button data-close>Cancel</button><button data-confirm>${escape(confirm)}</button></dialog>` };
}
J
cat > src/ui/toast.js <<'J'
import { escape } from './html.js';

// A message at the bottom of the screen. With `onUndo` it carries an Undo button for ten seconds.
export function toast({ text, onUndo }) {
  return { kind: 'toast', onUndo, html: `<div role="status">${escape(text)}${onUndo ? '<button data-undo>Undo</button>' : ''}</div>` };
}
J
cat > src/ui/menu.js <<'J'
import { escape } from './html.js';

export function menu(label, items) {
  return `<details class="menu"><summary aria-label="${escape(label)}">…</summary>${items.map(({ action, id, text }) => `<button data-action="${action}" data-id="${id}">${escape(text)}</button>`).join('')}</details>`;
}
J
cat > src/ui/sidebar.js <<'J'
import { escape } from './html.js';
import { menu } from './menu.js';

export function sidebar(library, current) {
  const rows = library.views.map((view) => `<li${view.id === current ? ' aria-current="page"' : ''}>
  <a href="#/views/${view.id}">${escape(view.name)}</a>
  ${menu(`Options for ${view.name}`, [{ action: 'rename-view', id: view.id, text: 'Rename' }])}
</li>`);
  return `<nav><h2>Views</h2><ul>${rows.join('')}</ul></nav>`;
}
J
cat > src/ui/books.js <<'J'
import { escape } from './html.js';

export function bookList(books) {
  return `<ul>${books.map((book) => `<li>${escape(book.title)} <button data-action="archive-book" data-id="${book.id}">Archive</button></li>`).join('')}</ul>`;
}
J
cat > src/app.js <<'J'
import { confirmDialog } from './ui/dialog.js';
import { bookList } from './ui/books.js';
import { sidebar } from './ui/sidebar.js';
import { toast } from './ui/toast.js';

export function createApp(library) {
  const app = {
    current: null,
    overlay: null,
    open(viewId) {
      app.current = viewId;
    },
    render() {
      const view = library.views.find(({ id }) => id === app.current);
      const books = view ? library.books.filter((book) => book.shelf === view.filter) : library.books;
      return `${sidebar(library, app.current)}<main><h1>${view ? view.name : 'All books'}</h1>${bookList(books)}</main>${app.overlay?.html ?? ''}`;
    },
    // Everything a person clicks arrives here with the button's data attributes.
    click(action, id, value) {
      if (action === 'rename-view') library.renameView(id, value);
      if (action === 'archive-book') {
        const { title } = library.books.find((book) => book.id === id);
        app.overlay = confirmDialog({
          title: `Archive ${title}?`, body: 'It leaves your shelves.', confirm: 'Archive',
          onConfirm() {
            library.archiveBook(id);
            app.overlay = toast({ text: `Archived ${title}` });
          },
        });
      }
    },
  };
  return app;
}
J
cat > test/app.test.mjs <<'J'
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createApp } from '../src/app.js';
import { createLibrary } from '../src/library.js';

test('a view can be renamed from its menu', () => {
  const library = createLibrary();
  const view = library.saveView('Poetry', 'poetry');
  const app = createApp(library);
  assert.match(app.render(), /data-action="rename-view" data-id="v1"/);
  app.click('rename-view', view.id, 'Poems');
  assert.match(app.render(), />Poems</);
});

test('archiving a book asks first', () => {
  const library = createLibrary({ books: [{ id: 'b1', title: 'Dune', shelf: 'novels' }] });
  const app = createApp(library);
  app.click('archive-book', 'b1');
  assert.equal(library.books.length, 1);
  app.overlay.onConfirm();
  assert.equal(library.books.length, 0);
});
J
git add -A
git commit -qm 'Shelf: books, saved views, renaming'

. "$here/oner.sh"
connect_oner "$here" <<'J'
{
  "me": { "name": "Robin" },
  "project": {
    "id": "p-shelf", "name": "Shelf", "purpose": "A reading list people keep in the browser.",
    "repos": { "github.com/acme/shelf": { "role": "app" } },
    "rules": {
      "r-remove": { "text": "Taking away something a person made happens at once and offers Undo in the toast. Undo puts it back where it was. Never ask first. The confirmation on archiving a book is older than this rule and stays until its own task.", "when": "adding a way to take something away", "mandatory": true, "decision": "Robin, 3 November: \"I'm tired of are-you-sure dialogs. Just do it and let me undo.\"" },
      "r-words": { "text": "The button that takes something away says Remove. Delete is kept for closing an account.", "when": "writing interface text", "mandatory": true, "decision": "Robin, 12 November" },
      "r-tests": { "text": "Run npm test before a commit.", "mandatory": false, "decision": "AGENTS.md" }
    }
  },
  "records": [
    { "id": "SHELF-7", "title": "Import books from a CSV file", "kind": "task", "status": "To do", "about": "People bring a list from another app.", "comments": [] },
    { "id": "SHELF-4", "title": "Rename a saved view", "kind": "task", "status": "Done", "about": "The menu of a view gets Rename.", "comments": [] }
  ]
}
J
