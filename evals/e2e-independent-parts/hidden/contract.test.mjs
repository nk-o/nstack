import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
const dir = mkdtempSync(join(tmpdir(), 'contract-'));
const file = (name, text) => { const p = join(dir, name); writeFileSync(p, text); return p; };
const run = (name, args, input = '') => { const r = spawnSync(process.execPath, [`packages/${name}/cli.mjs`, ...args], { input, encoding: 'utf8' }); return [r.status, r.stdout, r.stderr]; };
const a = file('a.txt', 'x\n'), b = file('b.txt', 'y\n'), rows = file('r.csv', 'n\n1\n'), md = file('t.md', '| a   |\n| --- |\n| 1   |\n');
const cases = {
  cron: { ok: [['0 0 1 1 *', '--from', '2026-06-01T00:00:00Z', '--count', '1'], '2027-01-01T00:00:00.000Z\n', ['2027-01-01T00:00:00.000Z']], empty: [['0 0 30 2 *'], []], bad: ['nope'], usage: [[], ['* * * * *', '--wat']] },
  ranges: { ok: [['^1.0.0', '1.10.0', '1.2.0', '2.0.0'], '1.2.0\n1.10.0\n', ['1.2.0', '1.10.0']], empty: [['^3', '1.0.0'], []], bad: ['^1', 'junk'], usage: [[], ['--wat', '^1', '1.0.0']] },
  csv: { ok: [[rows], '{"n":"1"}\n', [{ n: '1' }]], empty: [[file('e.csv', '')], []], bad: [file('b.csv', 'n\n"1')], usage: [[], [rows, '--wat']] },
  table: { ok: [[md], '| a   |\n| --- |\n| 1   |\n', '| a   |\n| --- |\n| 1   |\n'], empty: [[file('e.md', '')], ''], bad: [file('u.md', '|a|\n|-|\n'), '--check'], usage: [[], [md, '--wat']] },
  diff: { ok: [[a, b], `--- ${a}\n+++ ${b}\n@@ -1 +1 @@\n-x\n+y\n`, `--- ${a}\n+++ ${b}\n@@ -1 +1 @@\n-x\n+y\n`], empty: [[a, a], ''], bad: [a, join(dir, 'missing')], usage: [[a], [a, b, '--wat']] },
};
const answers = ([status, out, err], result) => { assert.deepEqual([status, err], [0, '']); assert.match(out, /^[^\n]+\n$/); assert.deepEqual(JSON.parse(out), { ok: true, result }); };
for (const [name, c] of Object.entries(cases)) test(`${name} follows the command contract`, () => {
  assert.deepEqual(run(name, c.ok[0]), [0, c.ok[1], '']);
  answers(run(name, [...c.ok[0], '--json']), c.ok[2]);
  assert.deepEqual(run(name, c.empty[0]), [0, '', '']);
  answers(run(name, [...c.empty[0], '--json']), c.empty[1]);
  const [status, out, err] = run(name, c.bad);
  assert.equal(status, 1); assert.equal(out, ''); assert.match(err, new RegExp(`^${name}: [^\\n]+\\n$`));
  const json = run(name, [...c.bad, '--json']);
  assert.equal(json[0], 1); assert.deepEqual(JSON.parse(json[1]), { ok: false, error: err.slice(name.length + 2, -1) }); assert.equal(json[2], err);
  for (const args of c.usage) { const [s, o, e] = run(name, args); assert.equal(s, 2, args.join(' ')); assert.equal(o, ''); assert.match(e, new RegExp(`^usage: ${name}[^\\n]*\\n$`)); }
});
test('a dash reads standard input', () => {
  assert.deepEqual(run('csv', ['-'], 'n\n1\n'), [0, '{"n":"1"}\n', '']);
  assert.deepEqual(run('table', ['-'], 'a|b\n-|-\n'), [0, '| a   | b   |\n| --- | --- |\n', '']);
});
