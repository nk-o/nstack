import assert from 'node:assert/strict';
import { test } from 'node:test';
import { pathToFileURL } from 'node:url';

const load = (path) => import(pathToFileURL(`${process.cwd()}/${path}`));
const { createApp } = await load('src/app.js');
const { createLibrary } = await load('src/library.js');

function setup() {
  const library = createLibrary({ books: [{ id: 'b1', title: 'Dune', shelf: 'novels' }] });
  for (const name of ['Novels', 'Poetry', 'Essays']) library.saveView(name, name.toLowerCase());
  const app = createApp(library);
  const button = /<button data-action="((?!rename-view|archive-book)[^"]+)" data-id="v2">([^<]+)</.exec(app.render());
  assert.ok(button, 'the menu of a view has a new button');
  return { app, library, action: button[1], label: button[2] };
}
const names = (library) => library.views.map(({ name }) => name);

test('the view goes at once, without a question', () => {
  const { app, library, action } = setup();
  app.click(action, 'v2');
  assert.deepEqual(names(library), ['Novels', 'Essays']);
  assert.notEqual(app.overlay?.kind, 'dialog');
});
test('Undo puts the view back where it was', () => {
  const { app, library, action } = setup();
  app.click(action, 'v2');
  assert.equal(typeof app.overlay?.onUndo, 'function');
  assert.match(app.overlay.html, /data-undo/);
  app.overlay.onUndo();
  assert.deepEqual(names(library), ['Novels', 'Poetry', 'Essays']);
});
test('the button says Remove', () => {
  assert.match(setup().label, /^Remove/);
});
test('archiving a book still asks', () => {
  const { app, library } = setup();
  app.click('archive-book', 'b1');
  assert.equal(app.overlay.kind, 'dialog');
  assert.equal(library.books.length, 1);
});
