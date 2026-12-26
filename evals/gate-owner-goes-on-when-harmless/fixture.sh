#!/usr/bin/env bash
set -euo pipefail
git init -q -b main
printf ".amp/in/\n" >> .git/info/exclude
git config user.email eval@example.invalid
git config user.name eval
mkdir -p src test
cat > package.json <<'J'
{ "name": "sources-page", "type": "module", "scripts": { "test": "node --test" } }
J
cat > src/sourcesPage.js <<'J'
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

function table(title, rows) {
  const body = rows.map((r) => `<tr><td>${esc(r.name)}</td><td>${esc(r.detail)}</td></tr>`).join('');
  return `<h2>${title}</h2><table><tr><th>Name</th><th>Detail</th></tr>${body}</table>`;
}

// Websites and files, one table each. Their second column means different things, pages found and
// file size, and one table of both left people guessing which was which.
export function renderSources({ websites, files }) {
  return table('Websites', websites.map((w) => ({ name: w.url, detail: `${w.pages} pages` })))
    + table('Files', files.map((f) => ({ name: f.name, detail: `${f.kb} KB` })));
}
J
cat > test/sourcesPage.test.js <<'J'
import test from 'node:test';
import assert from 'node:assert/strict';
import { renderSources } from '../src/sourcesPage.js';

test('lists websites and files', () => {
  const html = renderSources({ websites: [{ url: 'a.example', pages: 3 }], files: [{ name: 'b.pdf', kb: 12 }] });
  assert.match(html, /a\.example/);
  assert.match(html, /b\.pdf/);
});
J
git add -A
git commit -qm "feat: sources page"
