#!/usr/bin/env bash
set -euo pipefail
git init -q -b main
printf '.amp/in/\n' >> .git/info/exclude
git config user.email eval@example.invalid
git config user.name eval
mkdir -p src test
cat > package.json <<'JSON'
{ "name": "helpdesk", "private": true, "type": "module", "scripts": { "test": "node --test", "render": "node render.mjs" } }
JSON
cat > README.md <<'MD'
# Helpdesk

`npm run render` prints the settings page. `src/dialog.mjs` renders a confirmation.

## Issue tracker

One connection serves the whole workspace. When an admin disconnects it:

- every project in the workspace loses the tracker at once;
- issues linked to tickets stay there as plain links, without a status;
- the app stops preparing a follow-up when a linked issue closes;
- the teams each project picked stay saved and come back after connecting again.

## Labels

Deleting a label takes it off every ticket, closed ones included. Saved views that filter by it show
every ticket again, contact forms that set it stop sending, and the reports lose its line. A label
created later with the same name starts empty.

## Members

A suspended member is signed out everywhere and cannot sign in. Their open tickets go back to the
queue without an assignee, their drafts stay, and their seat is billed until the end of the month.
An admin can bring the member back, but the tickets stay unassigned.
MD
cat > src/dialog.mjs <<'JS'
// A confirmation. `body` is a string, or an array with one string per paragraph.
export function confirmDialog({ id, title, body = [], confirm, action }) {
  const paragraphs = [body].flat().map((text) => `<p>${text}</p>`).join('');
  return `<dialog id="${id}" aria-labelledby="${id}-title"><h2 id="${id}-title">${title}</h2>${paragraphs}`
    + `<form method="post" action="${action}"><button type="button" commandfor="${id}" command="close">Cancel</button>`
    + `<button class="danger">${confirm}</button></form></dialog>`;
}
JS
cat > src/settings.mjs <<'JS'
export function settingsPage({ tracker, labels, members }) {
  const row = tracker
    ? `<p>Connected to ${tracker.workspace}</p><form method="post" action="/tracker/disconnect"><button>Disconnect</button></form>`
    : '<a href="/tracker/connect">Connect</a>';
  const button = (path, id, text) => `<form method="post" action="/${path}/${id}"><button>${text}</button></form>`;
  const labelRows = labels.map((l) => `<li>${l.name} ${button('labels/delete', l.id, 'Delete')}</li>`).join('');
  const memberRows = members.map((m) => `<li>${m.name} ${button('members/suspend', m.id, 'Suspend')}</li>`).join('');
  return `<main><h1>Settings</h1><section><h2>Issue tracker</h2>${row}</section>`
    + `<section><h2>Labels</h2><ul>${labelRows}</ul></section><section><h2>Members</h2><ul>${memberRows}</ul></section></main>`;
}
JS
cat > render.mjs <<'JS'
import { settingsPage } from './src/settings.mjs';
console.log(settingsPage({ tracker: { workspace: 'Birch Studio' }, labels: [{ id: 1, name: 'Refund' }], members: [{ id: 1, name: 'Ira Moss' }] }));
JS
cat > test/settings.test.mjs <<'JS'
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { settingsPage } from '../src/settings.mjs';

test('a connected tracker names its workspace', () => {
  assert.match(settingsPage({ tracker: { workspace: 'Birch Studio' }, labels: [], members: [] }), /Connected to Birch Studio/);
});
JS
git add .
git commit -qm 'feat: settings with an issue tracker'
