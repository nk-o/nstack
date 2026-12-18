import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { grade, loadCases, normalizeTrace, parseVerdict, score } from '../bin/eval-lib.mjs';

const line = (o) => JSON.stringify(o);

// Graders name Claude's tools, so an Amp run must land on the same names or every
// tool_used grader silently fails on Amp.
test('an Amp trace is graded with the same tool names as a Claude trace', () => {
  const amp = normalizeTrace([
    line({ type: 'assistant', message: { content: [{ type: 'tool_use', id: 'a', name: 'skill', input: { name: 'oneshot' } }] } }),
    line({ type: 'assistant', message: { content: [{ type: 'tool_use', id: 'b', name: 'edit_file', input: { path: 'src/a.js' } }] } }),
    line({ type: 'assistant', message: { content: [{ type: 'text', text: 'Fixed.' }] } }),
    line({ type: 'result', subtype: 'success', is_error: false, result: 'Fixed.' }),
  ], 'amp');
  const graders = [
    { name: 'skill', type: 'tool_used', tool: 'Skill', input_match: '"skill":"oneshot"' },
    { name: 'edit', type: 'tool_used', tool: 'Edit', input_match: 'src/a\\.js' },
    { name: 'no-write', type: 'tool_used', tool: 'Write', min: 0, max: 0 },
  ];
  const results = grade(graders, { ...amp, created: [], work: '/nonexistent', diff: '' });
  assert.deepEqual(results.map((r) => r.passed), [true, true, true]);
  assert.equal(amp.lastMessage, 'Fixed.');
  assert.equal(amp.error, null);
});

test('a subagent call does not count as the main agent calling the tool', () => {
  const t = normalizeTrace([
    line({ type: 'assistant', parent_tool_use_id: 'x', message: { content: [{ type: 'tool_use', id: 'c', name: 'Edit', input: {} }] } }),
    line({ type: 'result', is_error: false, result: 'ok' }),
  ], 'claude');
  assert.equal(t.calls.length, 0);
});

test('a run without a result line is an error, not a zero score', () => {
  assert.match(normalizeTrace(['not json'], 'claude').error, /no result/);
});

test('regex, file, and order graders decide on the evidence', () => {
  const calls = [{ name: 'Read', input: {} }, { name: 'Edit', input: {} }];
  const results = grade([
    { name: 'a', type: 'regex', pattern: 'decided:', target: 'last_message' },
    { name: 'b', type: 'regex', pattern: 'x', match: 'count:2', target: 'last_message' },
    { name: 'c', type: 'file_exists', path: '.amp/in/*/plan.md', exists: false },
    { name: 'd', type: 'tool_order', first: { tool: 'Edit' }, then: { tool: 'Read' } },
  ], { calls, lastMessage: 'decided: x and x', trace: '', created: ['.amp/in/t/plan.md'], work: '/nonexistent', diff: '' });
  assert.deepEqual(results.map((r) => r.passed), [true, true, false, false]);
  assert.equal(score(results), 0.5);
});

test('a judge verdict is read from its first PASS or FAIL', () => {
  assert.deepEqual(parseVerdict('**FAIL** the test is missing'), { passed: false, explanation: 'the test is missing' });
  assert.equal(parseVerdict('maybe'), null);
});

test('every case loads and every regex compiles', () => {
  const cases = loadCases(new URL('../evals', import.meta.url).pathname);
  assert.ok(cases.length >= 40);
  for (const c of cases) {
    for (const g of c.graders) {
      assert.ok(['regex', 'file_exists', 'tool_used', 'tool_order', 'llm'].includes(g.type), `${c.name}/${g.name}`);
      if (g.pattern) new RegExp(g.pattern, g.flags ?? '');
    }
  }
});

test('the skill set passes the publish check', () => {
  const r = spawnSync(process.execPath, ['bin/amp-skills.mjs', 'check', '--offline'], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
});
