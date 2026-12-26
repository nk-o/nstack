import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

// Stands in for the Amp CLI and its server: threads are files, and a run starts a child thread,
// a grandchild, and a command in a process group of its own, as the real CLI does.
const FAKE_AMP = `#!/usr/bin/env node
const { spawn } = require('node:child_process');
const { readdirSync, readFileSync, writeFileSync } = require('node:fs');
const state = STATE;
const args = process.argv.slice(2);
const all = (flag) => args.flatMap((a, i) => (a === flag ? [args[i + 1]] : []));
const save = (t) => writeFileSync(state + '/' + t.id + '.json', JSON.stringify(t));
const load = () => readdirSync(state).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(state + '/' + f, 'utf8')));
if (args[0] === 'threads' && args[1] === 'search') {
  const want = Object.fromEntries(args[2].split(' ').map((f) => [f.slice(0, f.indexOf(':')), f.slice(f.indexOf(':') + 1)]));
  console.log(JSON.stringify(load().filter((t) => (!want.label || t.labels.includes(want.label))
    && (!want.parent || t.parent === want.parent) && (!want.archived || String(t.archived) === want.archived))));
} else if (args[0] === 'threads' && args[1] === 'archive') {
  save({ ...load().find((t) => t.id === args[2]), archived: true });
} else if (args[0] === '--execute') {
  const id = (n) => 'T-' + process.pid + '-' + n;
  const updatedAt = new Date().toISOString();
  save({ id: id(0), labels: all('--label'), archived: false, updatedAt });
  save({ id: id(1), labels: [], parent: id(0), archived: false, updatedAt });
  save({ id: id(2), labels: [], parent: id(1), archived: false, updatedAt });
  const tool = spawn('sleep', ['60'], { detached: true, stdio: 'ignore' });
  writeFileSync(state + '/pids-' + process.pid, process.pid + ' ' + tool.pid);
  const end = () => { try { process.kill(-tool.pid, 'SIGKILL'); } catch {} process.exit(); };
  process.on('SIGTERM', end);
  if (MODE === 'finish') {
    console.log(JSON.stringify({ type: 'system', session_id: id(0) }));
    console.log(JSON.stringify({ type: 'result', subtype: 'success', is_error: false, result: 'ok', session_id: id(0) }));
    end();
  }
  setInterval(() => {}, 1000);
}
`;

function setUp(t, mode, timeoutSeconds = 60) {
  const root = mkdtempSync(join(tmpdir(), 'nstack-eval-test-'));
  const state = join(root, 'state');
  const test = join(root, 'repo', 'evals', 'gate-x');
  for (const dir of [state, join(root, 'path'), join(root, 'repo', 'skills'), join(test, 'graders')]) mkdirSync(dir, { recursive: true });
  cpSync(join(import.meta.dirname, '..', 'bin'), join(root, 'repo', 'bin'), { recursive: true });
  writeFileSync(join(root, 'path', 'amp'), FAKE_AMP.replace('STATE', JSON.stringify(state)).replace('MODE', JSON.stringify(mode)), { mode: 0o755 });
  writeFileSync(join(root, 'repo', 'AGENTS.md'), 'Rules.\n');
  writeFileSync(join(test, 'prompt.md'), `---\ntimeout_seconds: ${timeoutSeconds}\n---\n\nSay ok.\n`);
  writeFileSync(join(test, 'graders', 'ok.md'), '---\ntype: regex\npattern: ok\n---\n');
  writeFileSync(join(test, 'fixture.sh'), 'git init -q -b main\ngit -c user.email=e@example.invalid -c user.name=e commit -q --allow-empty -m base\n');
  const threads = () => readdirSync(state).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(join(state, f), 'utf8')));
  const pids = () => readdirSync(state).filter((f) => f.startsWith('pids-')).flatMap((f) => readFileSync(join(state, f), 'utf8').split(' ').map(Number));
  t.after(() => {
    for (const pid of pids()) try { process.kill(pid, 'SIGKILL'); } catch {}
    rmSync(root, { recursive: true, force: true });
  });
  const start = (...args) => {
    const child = spawn(process.execPath, [join(root, 'repo', 'bin', 'eval.mjs'), ...args], {
      env: { ...process.env, PATH: `${join(root, 'path')}:${process.env.PATH}`, TMPDIR: root }, stdio: ['ignore', 'pipe', 'pipe'],
    });
    let output = '';
    for (const stream of [child.stdout, child.stderr]) stream.on('data', (chunk) => { output += chunk; });
    return { child, done: new Promise((resolve) => child.on('close', (code) => resolve({ code, output }))) };
  };
  return { root, state, threads, pids, start };
}

const alive = (pid) => {
  try {
    // A killed process stays as a zombie until its new parent reaps it.
    return !existsSync('/proc/self') ? process.kill(pid, 0) : readFileSync(`/proc/${pid}/stat`, 'utf8').split(') ')[1][0] !== 'Z';
  } catch {
    return false;
  }
};

async function until(check) {
  for (let i = 0; i < 200 && !check(); i++) await new Promise((r) => setTimeout(r, 50));
  assert.ok(check());
}

function assertNothingLeft({ threads, pids, root }, runs) {
  assert.equal(threads().length, runs * 3);
  assert.deepEqual(threads().filter((t) => !t.archived), []);
  assert.deepEqual(pids().filter(alive), []);
  assert.deepEqual(readdirSync(root).filter((f) => f.startsWith('nstack-eval-')), []);
}

test('an Amp eval leaves no open thread and no process when its runs finish', async (t) => {
  const place = setUp(t, 'finish');
  const { code, output } = await place.start('--agent', 'amp', '--runs', '2').done;
  assert.equal(code, 0, output);
  assertNothingLeft(place, 2);
});

test('an Amp eval leaves no open thread and no process when a run times out', async (t) => {
  const place = setUp(t, 'hang', 1);
  const { output } = await place.start('--agent', 'amp').done;
  assert.match(output, /timed out after 1s/);
  assertNothingLeft(place, 1);
});

for (const [signal, expected] of [['SIGINT', 130], ['SIGTERM', 143], ['SIGHUP', 129]]) {
  test(`an Amp eval stopped by ${signal} leaves no open thread and no process`, async (t) => {
    const place = setUp(t, 'hang');
    const { child, done } = place.start('--agent', 'amp', '--runs', '5', '--concurrency', '2');
    await until(() => place.pids().length === 4);
    child.kill(signal);
    child.kill(signal);
    const { code, output } = await done;
    assert.equal(code, expected, output);
    assertNothingLeft(place, 2);
  });
}

test('--clean-up closes what a killed eval left and spares threads that may still run', async (t) => {
  const place = setUp(t, 'hang');
  const { child, done } = place.start('--agent', 'amp');
  await until(() => place.pids().length === 2);
  child.kill('SIGKILL');
  await done;
  const fresh = await place.start('--clean-up').done;
  assert.match(fresh.output, /1 .*last hour/);
  assert.equal(place.threads().filter((thread) => thread.archived).length, 0);
  for (const thread of place.threads()) {
    writeFileSync(join(place.state, `${thread.id}.json`), JSON.stringify({ ...thread, updatedAt: '2020-01-01T00:00:00.000Z' }));
  }
  const old = await place.start('--clean-up').done;
  assert.equal(old.code, 0, old.output);
  assert.deepEqual(place.threads().filter((thread) => !thread.archived), []);
});
