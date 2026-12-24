import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { grade, loadCases, normalizeTrace, parseVerdict, runCommand, score } from '../bin/eval-lib.mjs';

const line = (o) => JSON.stringify(o);

// Graders name Claude's tools, so an Amp run must land on the same names or every
// tool_used grader silently fails on Amp.
// Codex loads a skill by reading its SKILL.md, often several in one brace-expanded path.
test('a Codex command that reads skills through brace expansion loads each of them', () => {
  const run = (command) => normalizeTrace([
    line({ type: 'item.completed', item: { id: 'c', type: 'command_execution', command, aggregated_output: '' } }),
    line({ type: 'turn.completed', usage: {} }),
  ], 'codex').calls.filter((c) => c.name === 'Skill').map((c) => c.input.skill);
  assert.deepEqual(run("bash -lc 'cat ../home/.agents/skills/{using-nstack/references/codex.md,oneshot/SKILL.md}'"), ['oneshot']);
  assert.deepEqual(run('sed -n 1,80p skills/{diagnose,oneshot}/SKILL.md'), ['diagnose', 'oneshot']);
  assert.deepEqual(run('cat skills/oneshot/{lanes/plan.md,SKILL.md} skills/{brainstorm/SKILL.md,spec/SKILL.md}'), ['oneshot', 'brainstorm', 'spec']);
  assert.deepEqual(run('cat skills/oneshot/lanes/plan.md'), []);
});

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

test('a command grader runs in the work tree with the case folder at hand', async () => {
  const work = mkdtempSync(join(tmpdir(), 'nstack-command-'));
  try {
    writeFileSync(join(work, 'made.txt'), 'x');
    const run = async (command) => {
      const [grader] = grade([{ name: 'c', type: 'command', command }], { calls: [], lastMessage: '', trace: '', created: [], work, diff: '' });
      return (await runCommand(grader.command, { work, home: '/clean-home', dir: '/case' })).passed;
    };
    assert.equal(await run('test -f made.txt && test "$CASE" = /case && test "$HOME" = /clean-home'), true);
    assert.equal(await run('test -f missing.txt'), false);
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
});

test('tokens come from the messages when the result line has none', () => {
  const message = (id, output) => line({ type: 'assistant', message: { id, usage: { input_tokens: 1, cache_read_input_tokens: 10, output_tokens: output }, content: [] } });
  const { usage } = normalizeTrace([message('a', 5), message('a', 5), message('b', 7), line({ type: 'result', is_error: false, result: 'ok' })], 'amp');
  assert.deepEqual([usage.inputTokens, usage.outputTokens], [22, 12]);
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
      assert.ok(['regex', 'file_exists', 'tool_used', 'tool_order', 'command', 'llm'].includes(g.type), `${c.name}/${g.name}`);
      if (g.pattern) new RegExp(g.pattern, g.flags ?? '');
    }
  }
});

test('the skill set passes the publish check', () => {
  const r = spawnSync(process.execPath, ['amp/publish.mjs', 'check', '--offline'], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
});

// Amp has no command that reads the setting, so this check is all that shows an edit made only there.
test('the publish check reports an Orb Resume Script that differs from the overlay', () => {
  const overlay = mkdtempSync(join(tmpdir(), 'nstack-overlay-'));
  const setting = join(overlay, 'setting.sh');
  const check = (current) => {
    writeFileSync(setting, current);
    return spawnSync(process.execPath, ['amp/publish.mjs', 'check', '--offline', '--overlay', overlay, '--resume-script', setting], { encoding: 'utf8' });
  };
  try {
    writeFileSync(join(overlay, 'orb-resume.sh'), 'echo one\n');
    // Amp drops the final newline when it saves the setting.
    assert.equal(check('echo one').status, 0);
    const edited = check('echo two');
    assert.equal(edited.status, 1);
    assert.match(edited.stderr, /Orb Resume Script/);
    assert.equal(check('').status, 1);
    rmSync(join(overlay, 'orb-resume.sh'));
    assert.equal(check('echo one').status, 1);
  } finally {
    rmSync(overlay, { recursive: true, force: true });
  }
});

const root = new URL('..', import.meta.url).pathname;

// Every client follows the Agent Skills spec: a client skips a skill whose name does not match
// its folder or whose description is too long, without saying so.
test('every skill meets the Agent Skills frontmatter rules', () => {
  for (const name of readdirSync(join(root, 'skills'))) {
    const text = readFileSync(join(root, 'skills', name, 'SKILL.md'), 'utf8');
    const front = /^---\n([\s\S]*?)\n---\n/.exec(text)?.[1] ?? '';
    assert.match(front, new RegExp(`^name: ${name}$`, 'm'), name);
    assert.ok(/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name) && name.length <= 64, name);
    const description = /^description: (?:>-\n)?([\s\S]*?)(?=\n[a-z-]+:|$)/m.exec(front)?.[1].replace(/\s+/g, ' ').trim() ?? '';
    assert.ok(description.length > 0 && description.length <= 1024, `${name}: description is ${description.length} characters`);
  }
});

// Other clients have none of Amp's tools, so a paragraph that names one must say it is for Amp.
test('Amp-only tools appear only in Amp-specific text', () => {
  const amp = /create_github_subscription|list_github_subscriptions|delete_github_subscription|send_thread_message|create_thread|update_thread|read_thread|thread_file_url|amp orb|tool_search|code_exec/;
  const files = (dir) => readdirSync(dir, { recursive: true }).map(String).filter((f) => f.endsWith('.md'));
  for (const file of files(join(root, 'skills'))) {
    if (file.endsWith('/amp.md')) continue;
    for (const paragraph of readFileSync(join(root, 'skills', file), 'utf8').split(/\n\s*\n/)) {
      if (amp.test(paragraph)) assert.match(paragraph, /\bAmp\b/, `${file}: ${paragraph.slice(0, 120)}`);
    }
  }
});

// Claude Code installs a new commit only when the plugin's version changes, so a version in its
// manifest or marketplace entry freezes every user on the copy they installed first.
test('the plugin manifests agree on name and version', () => {
  const read = (file) => JSON.parse(readFileSync(join(root, file), 'utf8'));
  const claude = read('.claude-plugin/plugin.json');
  const others = ['.cursor-plugin/plugin.json', 'gemini-extension.json'].map((f) => read(f));
  assert.deepEqual(new Set([claude, ...others].map((m) => m.name)), new Set(['nstack']));
  assert.equal(new Set(others.map((m) => m.version)).size, 1);
  const entry = read('.claude-plugin/marketplace.json').plugins[0];
  assert.equal(entry.source, './');
  assert.equal(claude.version ?? entry.version, undefined);
  // Gemini CLI runs any hooks/hooks.json in an extension without setting CLAUDE_PLUGIN_ROOT.
  assert.ok(existsSync(join(root, claude.hooks)) && !existsSync(join(root, 'hooks', 'hooks.json')));
});

// Each client reads the session context from its own field, and Claude Code reads every field it
// finds, so one run must write exactly one, holding using-nstack's text intact.
test('the session hook writes one context field per client', () => {
  const dir = mkdtempSync(join(tmpdir(), 'nstack-hook-'));
  mkdirSync(join(dir, 'hooks'));
  mkdirSync(join(dir, 'skills', 'using-nstack'), { recursive: true });
  copyFileSync(join(root, 'hooks', 'session-start'), join(dir, 'hooks', 'session-start'));
  const body = '\n# Rules\n\nA "quoted" C:\\path\\n, a\ttab, and a line that ends in CR\r\n---\nnot front matter\n';
  writeFileSync(join(dir, 'skills', 'using-nstack', 'SKILL.md'), `---\nname: using-nstack\n---\n${body}`);
  const run = (env) => {
    const r = spawnSync('sh', [join(dir, 'hooks', 'session-start')], { encoding: 'utf8', env: { PATH: process.env.PATH, ...env } });
    assert.equal(r.status, 0, r.stderr);
    return JSON.parse(r.stdout);
  };
  const text = `nstack rules for this session (the using-nstack skill):\n\n${body}`;
  const claude = { hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: text } };
  assert.deepEqual(run({ CLAUDE_PLUGIN_ROOT: dir }), claude);
  assert.deepEqual(run({ CLAUDE_PLUGIN_ROOT: dir, COPILOT_CLI: '1' }), { additionalContext: text });
  assert.deepEqual(run({ CURSOR_PLUGIN_ROOT: dir, CLAUDE_PLUGIN_ROOT: dir }), { additional_context: text });
  rmSync(dir, { recursive: true });
});
