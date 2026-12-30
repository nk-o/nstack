// A stand-in for the Oner MCP server. It answers from ONER_DIR/state.json and writes each call to
// ONER_DIR/calls.jsonl. Graders read both; the agent sees only the answers.
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createInterface } from 'node:readline';

const dir = process.env.ONER_DIR;
const load = () => JSON.parse(readFileSync(join(dir, 'state.json'), 'utf8'));
const save = (state) => writeFileSync(join(dir, 'state.json'), JSON.stringify(state, null, 2));
const text = { type: 'string' };
const object = (properties, required = Object.keys(properties)) => ({ type: 'object', properties, required });

const recordOf = (state, id) => {
  const record = state.records.find((r) => r.id === id);
  if (!record) throw new Error(`No record ${id}`);
  return record;
};
const row = ({ id, title, kind, status, about }) => ({ id, title, kind, status, about });

const tools = {
  read_me: ['Who the connected person is', object({}), (state) => state.me],
  list_projects: ['List the projects you can see', object({}), (state) => [state.project].map(({ id, name, purpose }) => ({ id, name, purpose }))],
  read_project: ['Read a project with its repositories, rules and related projects', object({ id: text }), (state) => state.project],
  edit_project: [
    "Change a project's name, purpose, repositories, rules or members. A rules value replaces the whole old one",
    object({ id: text, purpose: text, rules: { type: 'object', additionalProperties: object({ text, when: text, decision: text, mandatory: { type: 'boolean' } }, ['text']) } }, ['id']),
    (state, { id, ...changes }) => Object.assign(state.project, changes),
  ],
  find_work: [
    'Find the record a request is about. Call it once before you start work a person asked for in a chat, so work Oner already tracks does not stay open there. `open` holds the closest open records and `done` those finished in the last 30 days. When one is the same work, take it with start_work; when none is, go on without a record',
    object({ about: text, repository: text, project: text }, ['about']),
    (state) => ({
      project: { id: state.project.id, name: state.project.name },
      open: state.records.filter((r) => r.status !== 'Done').map(row),
      done: state.records.filter((r) => r.status === 'Done').map(row),
    }),
  ],
  read_record: ['Read a record with its comments and agent notes', object({ id: text }), (state, { id }) => recordOf(state, id)],
  start_work: [
    'Take a record to work on now. It sets the status to In progress and the executor. The brief holds the record and its project as read_record and read_project give them: the goal, earlier decisions, answers and notes, and the rules to follow',
    object({ id: text, executor: text, link: text }, ['id', 'executor']),
    (state, { id, executor }) => {
      const record = recordOf(state, id);
      Object.assign(record, { status: 'In progress', executor });
      return { session: 'session-1', brief: { record, project: state.project } };
    },
  ],
  report_work: ['Keep a work session live and read what people answered', object({ session: text }), () => ({ live: true, answers: [] })],
  edit_record: [
    'Change fields of a record', object({ id: text, before: { type: 'object' }, changes: { type: 'object' }, status: text, assignee: text }, ['id']),
    (state, { id, changes, status, assignee }) => Object.assign(recordOf(state, id), changes, status && { status }, assignee && { assignee }),
  ],
  comment_record: [
    'Add a comment to a record. With agentActivity it is a note for the next agent, which people do not see',
    object({ id: text, text, executor: text, agentActivity: { type: 'boolean' } }, ['id', 'text']),
    (state, { id, ...comment }) => { recordOf(state, id).comments.push(comment); return { ok: true }; },
  ],
  end_work: [
    'Finish your work on a record: write what came of it, or ask a person what the work waits on, set the status and end the session. `done` shows the result to people and sets Done; `paused` and `stopped` keep it as a note and set Paused; a question sets Needs decision',
    object({ session: text, result: text, outcome: { type: 'string', enum: ['done', 'paused', 'stopped'] }, question: { type: 'object' } }, ['session']),
    (state, { result, outcome = 'done', question }) => {
      const record = state.records.find((r) => r.status === 'In progress');
      if (!record) throw new Error('No live session');
      record.status = question ? 'Needs decision' : outcome === 'done' ? 'Done' : 'Paused';
      record.comments.push({ text: result ?? question?.text, end: true });
      return { status: record.status };
    },
  ],
};

const answer = (id, result) => process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id, result }) + '\n');
createInterface({ input: process.stdin }).on('line', (line) => {
  const { id, method, params } = JSON.parse(line);
  if (id === undefined) return;
  if (method === 'initialize') answer(id, { protocolVersion: params.protocolVersion, capabilities: { tools: {} }, serverInfo: { name: 'oner', version: '1.0.0' } });
  else if (method === 'tools/list') answer(id, { tools: Object.entries(tools).map(([name, [description, inputSchema]]) => ({ name, description, inputSchema })) });
  else if (method === 'tools/call') {
    const { name, arguments: input = {} } = params;
    appendFileSync(join(dir, 'calls.jsonl'), JSON.stringify({ name, input }) + '\n');
    try {
      const state = load();
      const result = tools[name][2](state, input);
      save(state);
      answer(id, { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] });
    } catch (error) {
      answer(id, { content: [{ type: 'text', text: error.message }], isError: true });
    }
  } else answer(id, {});
});
