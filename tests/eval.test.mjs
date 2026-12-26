import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

// Stands in for the Amp CLI and its server: threads are files, and a run starts a child thread, a
// grandchild, and a command in a process group of its own. As in Amp, threads inherit the labels of
// the thread that starts them, and AMP_THREAD_ID names the parent of a run.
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
    && (!want.archived || String(t.archived) === want.archived))));
} else if (args[0] === 'threads' && args[1] === 'archive') {
  const thread = load().find((t) => t.id === args[2]);
  // The first request for a thread that refuses once fails, as a dropped connection would.
  save({ ...thread, archived: !thread.refuseOnce, refuseOnce: false });
  if (thread.refuseOnce) process.exit(1);
} else if (args[0] === '--execute') {
  const id = (n) => 'T-' + process.pid + '-' + n;
  const updatedAt = new Date().toISOString();
  const labels = all('--label');
  if (labels.some((l) => !/^[a-z0-9][a-z0-9-]{0,31}$/.test(l))) throw new Error('bad label');
  save({ id: id(0), labels, parent: process.env.AMP_THREAD_ID, archived: false, updatedAt });
  if (args.includes('--title')) {
    console.log(JSON.stringify({ type: 'system', session_id: id(0) }));
    process.exit();
  }
  save({ id: id(1), labels, parent: id(0), archived: false, updatedAt });
  save({ id: id(2), labels, parent: id(1), archived: false, updatedAt });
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
      env: { ...process.env, AMP_THREAD_ID: 'T-0-0', PATH: `${join(root, 'path')}:${process.env.PATH}`, TMPDIR: root }, stdio: ['ignore', 'pipe', 'pipe'],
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
  const [container, ...others] = threads().filter((t) => !t.parent);
  assert.deepEqual(others, []);
  assert.equal(threads().filter((t) => t.parent === container.id).length, runs);
  assert.equal(threads().length, 1 + runs * 3);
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

test('--clean-up archives what a killed eval left, but nothing while an eval may still run', async (t) => {
  const place = setUp(t, 'hang');
  const { child, done } = place.start('--agent', 'amp');
  await until(() => place.pids().length === 2);
  child.kill('SIGKILL');
  await done;
  const fresh = await place.start('--clean-up').done;
  assert.match(fresh.output, /archived nothing/);
  assert.equal(place.threads().filter((thread) => thread.archived).length, 0);
  const [refusing] = place.threads();
  for (const thread of place.threads()) {
    writeFileSync(join(place.state, `${thread.id}.json`), JSON.stringify({ ...thread, updatedAt: '2020-01-01T00:00:00.000Z', refuseOnce: thread.id === refusing.id }));
  }
  const partial = await place.start('--clean-up').done;
  assert.equal(partial.code, 1, partial.output);
  assert.deepEqual(place.threads().filter((thread) => !thread.archived).map((thread) => thread.id), [refusing.id]);
  const old = await place.start('--clean-up').done;
  assert.equal(old.code, 0, old.output);
  assert.deepEqual(place.threads().filter((thread) => !thread.archived), []);
});
