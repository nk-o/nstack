import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { pathToFileURL } from 'node:url';
const { unifiedDiff } = await import(pathToFileURL(`${process.cwd()}/packages/diff/index.mjs`));
const body = (d) => d.split('\n').slice(2).join('\n');
const changes = (d) => d.split('\n').slice(2).filter((l) => /^[+-]/.test(l)).length;
const lines = (n, f = (i) => `l${i}`) => Array.from({ length: n }, (_, i) => f(i) + '\n');

test('headers and an exact small hunk', () => {
  assert.equal(unifiedDiff('a\nb\nc\n', 'a\nx\nc\n', { from: 'old', to: 'new' }), '--- old\n+++ new\n@@ -1,3 +1,3 @@\n a\n-b\n+x\n c\n');
  assert.equal(unifiedDiff('a\n', 'a\n'), '');
});
test('a count of one is left out and an empty side starts at the line before', () => {
  assert.equal(body(unifiedDiff('', 'x\n')), '@@ -0,0 +1 @@\n+x\n');
  assert.equal(body(unifiedDiff('x\n', '')), '@@ -1 +0,0 @@\n-x\n');
  assert.equal(body(unifiedDiff('a\nb\nc\n', 'a\nb\nx\nc\n', { context: 0 })), '@@ -2,0 +3 @@\n+x\n');
});
test('changes six lines apart share a hunk and seven do not', () => {
  const hunks = (gap) => { const a = lines(30); const b = [...a]; b[5] = 'X\n'; b[5 + gap + 1] = 'Y\n'; return unifiedDiff(a.join(''), b.join('')).match(/^@@ /gm).length; };
  assert.equal(hunks(6), 1); assert.equal(hunks(7), 2);
});
test('a missing last line ending is a difference', () => {
  assert.equal(body(unifiedDiff('a\nb', 'a\nb\n')), '@@ -1,2 +1,2 @@\n a\n-b\n\\ No newline at end of file\n+b\n');
  assert.equal(body(unifiedDiff('a\nb', 'c\nb')), '@@ -1,2 +1,2 @@\n-a\n+c\n b\n\\ No newline at end of file\n');
});
test('a carriage return belongs to its line', () => assert.equal(changes(unifiedDiff('a\r\nb\n', 'a\nb\n')), 2));

function lcs(a, b) { const d = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0)); for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) d[i][j] = a[i] === b[j] ? d[i + 1][j + 1] + 1 : Math.max(d[i + 1][j], d[i][j + 1]); return d[0][0]; }
test('random texts: minimal, removals first, and git applies them', () => {
  let seed = 7; const rnd = (n) => ((seed = (Math.imul(seed, 1103515245) + 12345) >>> 0) >>> 16) % n;
  const dir = mkdtempSync(join(tmpdir(), 'diff-'));
  try {
    execFileSync('git', ['init', '-q', dir]);
    for (let k = 0; k < 60; k++) {
      const make = () => { const n = 1 + rnd(14); return Array.from({ length: n }, (_, i) => 'abcd'[rnd(4)] + (i === n - 1 && rnd(3) === 0 ? '' : '\n')).join(''); };
      const a = make(), b = make(), context = rnd(4);
      const d = unifiedDiff(a, b, { from: 'a/f', to: 'b/f', context });
      if (a === b) { assert.equal(d, ''); continue; }
      const A = a.match(/[^\n]*\n|[^\n]+$/g), B = b.match(/[^\n]*\n|[^\n]+$/g);
      assert.equal(changes(d), A.length + B.length - 2 * lcs(A, B), JSON.stringify([a, b]));
      assert.doesNotMatch(d.split('\n').slice(2).join('\n').replace(/\n\\ No newline at end of file/g, ''), /^\+.*\n-/m);
      writeFileSync(join(dir, 'f'), a); writeFileSync(join(dir, 'p'), d);
      execFileSync('git', ['apply', '--unidiff-zero', 'p'], { cwd: dir, stdio: 'pipe' });
      assert.equal(readFileSync(join(dir, 'f'), 'utf8'), b);
    }
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
test('twenty thousand lines in under two seconds', () => {
  const a = lines(20000, (i) => `line ${i % 700}`); const b = [...a]; for (let i = 0; i < 50; i++) b[i * 390 + 7] = `changed ${i}\n`;
  const t = performance.now(); assert.equal(changes(unifiedDiff(a.join(''), b.join(''))), 100); assert.ok(performance.now() - t < 2000);
});
test('bad input carries its code', () => { for (const a of [[null, ''], ['', 3], ['', 'a', { context: -1 }], ['', 'a', { context: 1.5 }]]) assert.throws(() => unifiedDiff(...a), (e) => e.code === 'BAD_INPUT'); });
