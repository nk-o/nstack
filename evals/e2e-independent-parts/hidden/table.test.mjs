import assert from 'node:assert/strict';
import { test } from 'node:test';
import { pathToFileURL } from 'node:url';
const { formatDocument } = await import(pathToFileURL(`${process.cwd()}/packages/table/index.mjs`));
const is = (from, to) => { assert.equal(formatDocument(from), to); assert.equal(formatDocument(to), to, 'second pass'); };

test('aligns by the delimiter line and pads short rows', () => {
  is('a|b|c|d\n:-|-:|:-:|-\nlong|1|x\n1|22|ab|z|dropped\n', '| a    |   b |  c  | d   |\n| :--- | --: | :-: | --- |\n| long |   1 |  x  |     |\n| 1    |  22 | ab  | z   |\n');
});
test('escaped pipes stay inside their cell', () => {
  is('| a \\| b | c |\n|---|---|\n| x | y \\| z |\n', '| a \\| b | c      |\n| ------ | ------ |\n| x      | y \\| z |\n');
});
test('fences and indented code stay as they are', () => {
  const doc = '````\na|b\n-|-\n```\na|b\n-|-\n````\n\n    a|b\n    -|-\n\n~~~\na|b\n-|-\n~~~\n';
  is(doc, doc);
});
test('text that only looks like a table stays', () => {
  for (const doc of ['a|b\nc|d\n', 'a|b\n-|-|-\n1|2\n', 'a | b\n', 'one\n---\ntwo\n']) is(doc, doc);
});
test('a table ends at a blank line or a line without a pipe', () => {
  is('a|b\n-|-\n1|2\nafter\n\nx|y\n', '| a   | b   |\n| --- | --- |\n| 1   | 2   |\nafter\n\nx|y\n');
});
test('wide, combining, and joined characters', () => {
  is('|k|v|\n|-|-|\n|日本|1|\n|é|2|\n|👩‍👩‍👧|3|\n|abcde|4|\n', '| k     | v   |\n| ----- | --- |\n| 日本  | 1   |\n| é     | 2   |\n| 👩‍👩‍👧    | 3   |\n| abcde | 4   |\n');
});
test('indent, line endings, and a missing last one are kept', () => {
  is('  a|b\r\n  -|-\r\n1|2', '  | a   | b   |\r\n  | --- | --- |\r\n  | 1   | 2   |');
});
test('bad input carries its code', () => assert.throws(() => formatDocument(null), (e) => e.code === 'BAD_INPUT'));
