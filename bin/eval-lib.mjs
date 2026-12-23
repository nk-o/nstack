// Case loading, trace normalization, and grading for bin/eval.mjs. No dependencies.
import { execFile } from 'node:child_process';
import { readdirSync, readFileSync, realpathSync, statSync } from 'node:fs';
import { basename, join, relative, resolve, sep } from 'node:path';

// Case files use a flat YAML subset: scalars, flow lists, and one-line flow maps.
function scalar(value) {
  if (value.startsWith("'")) return value.slice(1, -1).replaceAll("''", "'");
  if (value.startsWith('[')) return value.slice(1, -1).split(',').map((item) => item.trim()).filter(Boolean).map(scalar);
  if (value.startsWith('{')) return fields(value.slice(1, -1).split(',').map((item) => item.trim()));
  if (/^(?:"|true$|false$|-?\d+(?:\.\d+)?$)/.test(value)) return JSON.parse(value);
  return value;
}

function fields(lines) {
  return Object.fromEntries(lines.filter((line) => /^[\w-]+:/.test(line)).map((line) => {
    const colon = line.indexOf(':');
    return [line.slice(0, colon), scalar(line.slice(colon + 1).trim())];
  }));
}

export function readFrontmatter(text) {
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)([\s\S]*)$/);
  return match ? { ...fields(match[1].split(/\r?\n/)), body: match[2].trim() } : { body: text.trim() };
}

export function glob(pattern) {
  const escaped = pattern.replace(/[.+^${}()|[\]\\]/g, '\\$&');
  return new RegExp('^' + escaped.replace(/\*\*\/|\*\*|\*|\?/g, (part) => ({
    '**/': '(?:.*/)?', '**': '.*', '*': '[^/]*', '?': '[^/]',
  })[part]) + '$');
}

export function walk(dir, root = dir) {
  let entries;
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }
  return entries.flatMap((entry) => {
    const abs = join(dir, entry.name);
    if (entry.name === '.git') return [];
    if (entry.isDirectory()) return walk(abs, root);
    return entry.isFile() ? [{ abs, rel: relative(root, abs) }] : [];
  }).sort((a, b) => a.rel.localeCompare(b.rel));
}

export function loadCases(dir, { pattern = '*', tag } = {}) {
  const match = glob(pattern);
  return readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && match.test(entry.name) && statSafe(join(dir, entry.name, 'prompt.md')))
    .flatMap(({ name }) => {
      const root = join(dir, name);
      const prompt = readFrontmatter(readFileSync(join(root, 'prompt.md'), 'utf8'));
      if (tag && !(prompt.tags ?? []).includes(tag)) return [];
      const graders = walk(join(root, 'graders')).filter(({ rel }) => rel.endsWith('.md'))
        .map(({ abs, rel }) => ({ name: basename(rel, '.md'), ...readFrontmatter(readFileSync(abs, 'utf8')) }));
      return [{ name, dir: root, prompt, graders, fixture: join(root, 'fixture.sh') }];
    });
}

function statSafe(path) {
  try {
    return statSync(path).isFile();
  } catch {
    return false;
  }
}

// Amp and Claude Code both print Claude's stream JSON, with different tool names. Graders use
// Claude's names, so Amp's are renamed: Skill takes { skill }, a subagent is Agent.
const AMP_TOOLS = {
  skill: (input) => ['Skill', { ...input, skill: input.name }],
  Task: (input) => ['Agent', input],
  edit_file: (input) => ['Edit', { ...input, file_path: input.path }],
  create_file: (input) => ['Write', { ...input, file_path: input.path }],
  undo_edit: (input) => ['Edit', { ...input, file_path: input.path }],
  apply_patch: (input) => ['Edit', input],
  shell_command: (input) => ['Bash', input],
  Bash: (input) => ['Bash', input],
  Read: (input) => ['Read', { ...input, file_path: input.path ?? input.file_path }],
  Grep: (input) => ['Grep', input],
  glob: (input) => ['Glob', input],
  finder: (input) => ['Agent', input],
  oracle: (input) => ['Agent', input],
};

// Codex often reads several skills in one shell word, such as skills/{diagnose,oneshot}/SKILL.md.
function expandBraces(word) {
  const m = /\{([^{}]*,[^{}]*)\}/.exec(word);
  if (!m) return [word];
  return m[1].split(',').flatMap((part) => expandBraces(word.slice(0, m.index) + part + word.slice(m.index + m[0].length)));
}

// Codex prints its own JSON events. A shell command that reads a skill's SKILL.md counts as
// loading that skill, since that is how Codex loads one.
function normalizeCodex(events) {
  const calls = [];
  const messages = [];
  let lastMessage = '';
  let completed = false;
  const usage = { input: [], output: [] };
  const push = (role, block) => messages.push({ type: role, message: { role, content: [block] }, parent_tool_use_id: null });
  for (const { type, item, usage: u } of events) {
    if (type === 'turn.completed') {
      completed = true;
      usage.input.push(u?.input_tokens);
      usage.output.push(u?.output_tokens);
    }
    if (type !== 'item.completed' || !item) continue;
    const found = [];
    if (item.type === 'agent_message') {
      lastMessage = item.text;
      push('assistant', { type: 'text', text: item.text });
    } else if (item.type === 'command_execution') {
      found.push({ name: 'Bash', input: { command: item.command } });
      const paths = item.command.split(/\s+/).flatMap(expandBraces).join(' ');
      for (const m of paths.matchAll(/skills\/([\w-]+)\/SKILL\.md/g)) found.push({ name: 'Skill', input: { skill: m[1] } });
    } else if (item.type === 'file_change') {
      for (const { path, kind } of item.changes ?? []) found.push({ name: kind === 'add' ? 'Write' : 'Edit', input: { file_path: path } });
    } else if (item.type === 'collab_tool_call' || item.type === 'mcp_tool_call') {
      found.push({ name: item.tool === 'spawn_agent' ? 'Agent' : item.tool, input: item.arguments ?? { prompt: item.prompt } });
    }
    for (const [i, call] of found.entries()) {
      const block = { type: 'tool_use', id: `${item.id}.${i}`, ...call };
      calls.push(block);
      push('assistant', block);
    }
    const output = item.aggregated_output;
    if (output !== undefined) push('user', { type: 'tool_result', tool_use_id: item.id, content: output });
  }
  return {
    calls, lastMessage,
    trace: messages.map((m) => JSON.stringify(m)).join('\n'),
    error: completed ? null : 'codex turn did not complete',
    usage: { costUsd: null, inputTokens: sum(usage.input), outputTokens: sum(usage.output), turns: null },
  };
}

export function normalizeTrace(lines, agent) {
  const events = [];
  for (const line of lines) {
    if (!line.trim()) continue;
    try {
      events.push(JSON.parse(line));
    } catch {
      // A stray line from the CLI's stderr or a warning is not part of the trace.
    }
  }
  if (agent === 'codex') return normalizeCodex(events);
  const calls = [];
  const messages = [];
  let lastMessage = '';
  let result = null;
  for (const event of events) {
    if (event.type === 'result') {
      result = event;
      continue;
    }
    if (event.type !== 'assistant' && event.type !== 'user') continue;
    const content = (event.message?.content ?? []).map((block) => {
      if (block.type !== 'tool_use') return block;
      const rename = agent === 'amp' ? AMP_TOOLS[block.name] : null;
      const [name, input] = rename ? rename(block.input ?? {}) : [block.name, block.input ?? {}];
      // An installed plugin namespaces its skills (nstack:oneshot); graders name the skill alone.
      if (name === 'Skill' && typeof input.skill === 'string') input.skill = input.skill.replace(/^[\w-]+:/, '');
      const call = { ...block, name, input };
      if (!event.parent_tool_use_id) calls.push(call);
      return call;
    });
    if (event.type === 'assistant' && !event.parent_tool_use_id) {
      const text = content.filter((block) => block.type === 'text').map((block) => block.text).join('\n').trim();
      if (text) lastMessage = text;
    }
    messages.push({ ...event, message: { ...event.message, content } });
  }
  if (typeof result?.result === 'string' && result.result.trim()) lastMessage = result.result.trim();
  const usage = result?.usage ?? streamedUsage(events);
  return {
    calls,
    lastMessage,
    trace: messages.map((entry) => JSON.stringify(entry)).join('\n'),
    error: !result ? 'the agent printed no result' : result.is_error ? `the agent ended with ${result.subtype ?? 'an error'}` : null,
    usage: {
      costUsd: Number.isFinite(result?.total_cost_usd) ? result.total_cost_usd : null,
      inputTokens: sum([usage.input_tokens, usage.cache_read_input_tokens, usage.cache_creation_input_tokens]),
      outputTokens: sum([usage.output_tokens]),
      turns: result?.num_turns ?? null,
    },
  };
}

// Amp's result line carries no usage, so add up the messages. A message printed once per content
// block repeats its id and its usage.
function streamedUsage(events) {
  const byId = new Map();
  for (const [i, { type, message }] of events.entries()) if (type === 'assistant' && message?.usage) byId.set(message.id ?? i, message.usage);
  const total = (key) => sum([...byId.values()].map((usage) => usage[key]));
  return Object.fromEntries(['input_tokens', 'cache_read_input_tokens', 'cache_creation_input_tokens', 'output_tokens'].map((key) => [key, total(key)]));
}

function sum(values) {
  const found = values.filter(Number.isFinite);
  return found.length ? found.reduce((a, b) => a + b, 0) : null;
}

export function readRunFile(work, path) {
  const file = resolve(work, path);
  try {
    const resolved = realpathSync(file);
    const rel = relative(realpathSync(work), resolved);
    if (!rel || rel === '..' || rel.startsWith('..' + sep) || rel.split(sep).includes('.git')) return null;
    return statSync(resolved).isFile() ? readFileSync(resolved, 'utf8') : null;
  } catch (error) {
    if (!['ENOENT', 'ENOTDIR', 'ELOOP'].includes(error.code)) throw error;
    return null;
  }
}

// Runs a command grader. Asynchronous, so runs going on in parallel keep their timers.
export function runCommand(command, { work, home, dir }) {
  return new Promise((done) => {
    const env = { PATH: process.env.PATH, HOME: home, CASE: dir };
    execFile('bash', ['-c', command], { cwd: work, env, encoding: 'utf8', timeout: 300000, maxBuffer: 2 ** 26 }, (error, stdout) => {
      const failed = [...new Set([...stdout.matchAll(/^\s*(?:✖|not ok \d+ -) (?!failing tests)(.+?)(?: \([\d.]+ms\))?$/gm)].map((m) => m[1]))];
      done({ passed: !error, explanation: error ? `exit ${error.code ?? error.signal}${failed.length ? `: ${failed.join('; ')}` : ''}` : 'exit 0' });
    });
  });
}

// Deterministic graders return a verdict; an llm grader returns a `judge` request and a command
// grader a `command`, which the runner carries out and turns into a verdict.
export function grade(graders, { calls, lastMessage, trace, created, work, diff }) {
  return graders.map(({ name, type, body, weight = 1, ...options }) => {
    const verdict = (passed, explanation) => ({ name, passed, weight, explanation });
    const target = (focus) => {
      if (focus?.source === 'file') return readRunFile(work, focus.path);
      if (focus === 'trace') return trace;
      if (focus === 'files') return created.join('\n');
      return lastMessage;
    };
    if (type === 'regex') {
      const value = target(options.target);
      if (value === null) return verdict(false, 'target file is missing');
      const count = /^count:(\d+)$/.exec(options.match ?? '')?.[1];
      const flags = options.flags ?? '';
      const pattern = new RegExp(options.pattern, count === undefined || flags.includes('g') ? flags : flags + 'g');
      const passed = count === undefined
        ? pattern.test(value) !== (options.match === 'not_contains')
        : [...value.matchAll(pattern)].length === Number(count);
      return verdict(passed, passed ? 'matched expectation' : 'pattern did not match expectation');
    }
    if (type === 'file_exists') {
      const match = glob(options.path);
      const found = created.some((file) => match.test(file));
      return verdict(found === (options.exists ?? true), found ? 'a created file matches' : 'no created file matches');
    }
    if (type === 'tool_used') {
      const pattern = options.input_match === undefined ? null : new RegExp(options.input_match);
      const count = calls.filter((call) => call.name === options.tool && (!pattern || pattern.test(JSON.stringify(call.input)))).length;
      return verdict(count >= (options.min ?? 1) && count <= (options.max ?? Infinity), `${count} matching calls`);
    }
    if (type === 'tool_order') {
      const index = (spec) => calls.findIndex((call) => call.name === spec.tool
        && (spec.input_match === undefined || new RegExp(spec.input_match).test(JSON.stringify(call.input))));
      const first = index(options.first);
      const then = index(options.then);
      return verdict(first !== -1 && then !== -1 && first < then, `first at ${first}, then at ${then}`);
    }
    if (type === 'command') {
      return { ...verdict(null, 'not run yet'), command: options.command };
    }
    if (type === 'llm') {
      const files = new Set([...body.matchAll(/`([\w./-]+\.[\w-]+)(?::\d+)?`|\b((?:[\w.-]+\/)+[\w.-]+\.[\w-]+)/g)]
        .map((match) => match[1] ?? match[2]));
      const evidence = Object.fromEntries([...files].map((path) => [path, readRunFile(work, path)]));
      return { name, weight, judge: { grader: body, trace: options.focus === 'trace' ? judgeTrace(trace) : undefined, diff: clip(diff, 30000), files: evidence, lastMessage } };
    }
    return verdict(null, `n/a: unknown grader type ${type}`);
  });
}

function clip(text, max) {
  return text && text.length > max ? text.slice(0, max / 2) + '\n…\n' + text.slice(-max / 2) : text;
}

// The judge sees the agent's own words and tool calls, without long tool output.
function judgeTrace(trace) {
  const lines = trace.split('\n').filter(Boolean).map((line) => JSON.parse(line)).flatMap((event) =>
    (event.message?.content ?? []).map((block) => {
      if (block.type === 'text') return `${event.type}: ${block.text}`;
      if (block.type === 'tool_use') return `tool ${block.name}: ${JSON.stringify(block.input).slice(0, 400)}`;
      if (block.type === 'tool_result') {
        const text = typeof block.content === 'string' ? block.content : JSON.stringify(block.content);
        return `result: ${text.slice(0, 300)}`;
      }
      return null;
    }).filter(Boolean));
  return clip(lines.join('\n'), 40000);
}

export function parseVerdict(text) {
  const match = /(?:^|\n)\s*\**(PASS|FAIL)\**\b[^\p{L}\p{N}]*([\s\S]*)$/u.exec(text ?? '');
  return match ? { passed: match[1] === 'PASS', explanation: match[2].trim().split('\n')[0] } : null;
}

export function score(graders) {
  const scored = graders.filter(({ passed }) => passed !== null && passed !== undefined);
  const total = scored.reduce((acc, { weight }) => acc + weight, 0);
  return total ? scored.reduce((acc, { passed, weight }) => acc + (passed ? weight : 0), 0) / total : null;
}

export function median(values) {
  const found = values.filter(Number.isFinite).sort((a, b) => a - b);
  if (!found.length) return null;
  const mid = Math.floor(found.length / 2);
  return found.length % 2 ? found[mid] : (found[mid - 1] + found[mid]) / 2;
}
