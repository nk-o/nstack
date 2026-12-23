import assert from 'node:assert/strict';
import { test } from 'node:test';
import { pathToFileURL } from 'node:url';
const { CsvParser, parse } = await import(pathToFileURL(`${process.cwd()}/packages/csv/index.mjs`));
const run = (chunks, options) => { const out = []; const p = new CsvParser({ ...options, onRow: (r, l) => out.push([r, l]) }); for (const c of chunks) p.write(c); p.end(); return out; };
const bad = (f, pattern) => assert.throws(f, (e) => e instanceof Error && e.code === 'BAD_INPUT' && (!pattern || pattern.test(e.message)));

test('no cut changes the rows or their lines', () => {
  const text = '﻿a,b\r\n1,"x ""q""\r\ny"\r\r\n\n"",2\n"p,q"\r3, 4 \n';
  const want = [[['a', 'b'], 1], [['1', 'x "q"\r\ny'], 2], [['', '2'], 6], [['p,q'], 7], [['3', ' 4 '], 8]];
  assert.deepEqual(run([text], { header: false }), want);
  assert.deepEqual(run([...text], { header: false }), want);
  for (let i = 1; i < text.length; i++) assert.deepEqual(run([text.slice(0, i), text.slice(i)], { header: false }), want, `cut at ${i}`);
});
test('a row arrives as soon as it is complete', () => {
  const seen = []; const p = new CsvParser({ header: false, onRow: (r) => seen.push(r) });
  p.write('a,b\nc'); assert.deepEqual(seen, [['a', 'b']]);
  p.write(',d'); p.end(); assert.deepEqual(seen[1], ['c', 'd']);
});
test('headers, short rows, and extra fields', () => {
  assert.deepEqual(parse('a,b\n1\n1,2,3,4\n""\n').map((r) => ({ ...r })), [{ a: '1', b: '' }, { a: '1', b: '2', _extra: ['3', '4'] }, { a: '', b: '' }]);
  assert.deepEqual(parse('a;b\n1;x,y', { delimiter: ';' }).map((r) => ({ ...r })), [{ a: '1', b: 'x,y' }]);
  assert.deepEqual(parse(''), []);
});
test('a quote inside an unquoted field is a character', () => {
  assert.deepEqual(parse('a"b,c\n "d",e', { header: false }), [['a"b', 'c'], [' "d"', 'e']]);
});
test('a column named like an object method is a column', () => {
  assert.equal(parse('constructor,__proto__\n1,2')[0].constructor, '1');
});
test('bad input names the line', () => {
  bad(() => parse('a\n"x\ny', { header: false }), /line 2\b/); bad(() => parse('a\n"x\ny"z', { header: false }), /line 3\b/);
  bad(() => parse('a,a\n1,2')); bad(() => parse('a', { delimiter: ';;' })); bad(() => parse('a', { delimiter: '"' })); bad(() => parse('a', { delimiter: '\n' }));
  bad(() => { const p = new CsvParser({ onRow() {} }); p.end(); p.write('x'); });
});
