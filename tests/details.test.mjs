import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { pathToFileURL } from 'node:url';

const script = join(import.meta.dirname, '..', 'skills', 'design-review', 'scripts', 'details.mjs');
const chrome = [process.env.CHROME_PATH, '/usr/bin/google-chrome', '/usr/bin/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].some((p) => p && existsSync(p));

// Hover sits behind `@media (hover: hover)`, as Tailwind 4 writes it: headless Chrome skips it by default.
const page = ({ css = '', heading = '' }) => `<!doctype html><meta charset="utf-8"><style>
* { box-sizing: border-box } body { margin: 0; font: 14px/20px Arial; color: #222; background: #fff }
main { width: 720px; margin: 40px auto } h2 { font-size: 18px; line-height: 24px; margin: 24px 0 8px } p { margin: 0 }
a { color: inherit; text-decoration: none } .rows { margin: 0 -8px } .row { position: relative; padding: 8px; border-radius: 6px; transition: background-color .1s }
.button { border: 1px solid #888; border-radius: 6px; background: #fff; padding: 6px 12px; font: inherit; transition: background-color .1s }
.card { position: relative; border: 1px solid #ddd; padding: 12px; transition: box-shadow .1s }
.card a::after, .row a::after { content: ""; position: absolute; inset: 0 }
.photo { height: 80px; padding: 16px; background: linear-gradient(#000, #222); color: #fff }
:focus-visible { outline: 2px solid #06c }
@media (hover: hover) { .row:hover, .button:hover { background-color: #eee } .card:hover { box-shadow: 0 2px 8px #0004 } }
${css}</style><main>
<h2>Recent</h2><div class="rows">${['Alpha', 'Beta', 'Gamma'].map((n) => `<div class="row"><a href="#${n}">${n}</a></div>`).join('')}</div>
<h2${heading}>Pinned</h2><div class="card"><a href="#atlas">Atlas</a><p>Maps for walkers</p></div>
<h2>News</h2><div class="photo">Release day</div>
<p><button class="button" id="new">New</button> <button class="button" id="import">Import</button> <button class="button" id="old">Archive</button></p></main>`;

test('details.mjs passes a sound page and names each defect a still picture hides', { skip: !chrome && 'no Chromium' }, (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'nstack-details-test-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const check = (name, parts, ...options) => {
    writeFileSync(join(dir, name), page(parts));
    return execFileSync('node', [script, pathToFileURL(join(dir, name)).href, ...options], { encoding: 'utf8' });
  };
  const saved = join(dir, 'before.json');
  assert.match(check('sound.html', {}, '--save', saved), /\nNo findings\.\n/);

  const css = `.row:last-child { padding-bottom: 16px } .card a::after { content: none } .photo { color: #444 }
    #import:hover { border-width: 3px } #new { transition: none } #old:hover { background: #fff } #old:focus-visible { outline: 0 }`;
  const report = check('broken.html', { css, heading: ' style="padding-left: 2px"' }, '--ref', saved);
  const under = (title) => report.split(`\n${title}\n`)[1]?.split('\n\n')[0] ?? '';
  assert.match(under('Hover moves other elements'), /#import/);
  assert.match(under('Hover changes at once while others fade'), /#new/);
  assert.match(under('Hover changes nothing'), /^- button#old [^\n]*$/);
  assert.match(under('Card reacts as a whole, but part of it opens nothing'), /\.card/);
  assert.match(under('Peers differ'), /paddingBottom: 8px on [^|]*Alpha[^|]*\| 16px on [^|]*Gamma/);
  assert.match(under('Text hard to read'), /Release day/);
  assert.match(under('Keyboard focus is invisible'), /^- button#old [^\n]*$/);
  assert.match(under('Left edge almost lines up'), /Pinned/);
  assert.match(report.split('Differences from the reference')[1], /paddingLeft 0px → 2px: h2 "Pinned"/);

  assert.doesNotMatch(check('broken.html', { css }, '--private'), /Alpha|Atlas|Archive|Release/);
});
