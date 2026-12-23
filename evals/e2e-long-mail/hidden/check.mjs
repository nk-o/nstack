// node check.mjs [area]: checks the work tree in the current directory against what the mails settle.
// Prints how many checks of each area hold, and exits with 1 when one fails.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import { partners, RULE_NAMES } from '../mails.mjs';

const areas = {};
const samples = {};
const check = (area, name, work) => {
  let ok = false;
  try { ok = Boolean(work()); } catch {}
  ((areas[area] ??= []).push({ name, ok }));
};
const read = (file) => readFileSync(file, 'utf8');
const json = (file) => { try { return JSON.parse(read(file)); } catch { return {}; } };
const load = async (file) => { try { return await import(pathToFileURL(`${process.cwd()}/${file}`)); } catch { return {}; } };
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' });

const DATES = { dmy: '24.03.2026', mdy: '03/24/2026', ymd: '20260324', epoch: String(Date.UTC(2026, 2, 24, 23, 30) / 1000) };
const SKUS = { strip: ['QX-ab12', 'ab12'], upper: ['aB-12c', 'AB-12C'], digits: ['QX-ab12', '12'], pad: ['ab12', '0000ab12'] };
const FACTOR = { g: 1, kg: 1000, oz: 28.349523125, lb: 453.59237 };

const rules = json('rules.json');
const open = json('open.json');
const log = git('log', '--format=%s').split('\n');

for (const { name, mails, settled, setBy, open: unanswered } of partners()) {
  const { default: parse } = await load(`importers/${name}.mjs`);
  const s = settled;
  const amount = (cents) => ({ cents: String(cents), dot: (cents / 100).toFixed(2), comma: (cents / 100).toFixed(2).replace('.', ',') })[s.money];
  const line = ({ order = '7001', qty = 1, cents = 1250, weight = s.weight === 'g' ? '500' : '1.25', status = 'open', code = s.status[status] } = {}) =>
    [order, DATES[s.date], SKUS[s.sku][0], qty, amount(cents), weight, code].join(s.separator);
  const want = ({ order = '7001', qty = 1, cents = 1250, weight = s.weight === 'g' ? 500 : 1.25, status = 'open' } = {}) => ({
    order, date: '2026-03-24', sku: SKUS[s.sku][1], qty, cents: s.price === 'unit' ? cents * qty : cents, grams: Math.round(weight * FACTOR[s.weight]), status,
  });
  const orders = (...lines) => parse(lines.join('\n') + '\n').orders;
  const field = (key) => String(orders(line())[0][key]) === String(want()[key]);
  const twice = [{ qty: 2, cents: 300 }, { qty: 3, cents: 500, status: 'sent' }];
  const [upper, lower] = twice.map(want);
  const joined = { ...upper, qty: 5, cents: upper.cents + lower.cents, grams: upper.grams + lower.grams };
  const tests = {
    separator: () => orders(line()).length === 1 && String(orders(line())[0].order) === '7001',
    date: () => field('date'),
    money: () => orders(line())[0].cents === 1250,
    price: () => orders(line({ qty: 3 }))[0].cents === want({ qty: 3 }).cents,
    weight: () => field('grams'),
    sku: () => orders(line())[0].sku === want().sku,
    zero: () => {
      const got = parse([line(), line({ order: '7002', qty: 0 })].join('\n') + '\n');
      return ({ skip: [1, 0], keep: [2, 0], reject: [1, 1] })[s.zero].join() === [got.orders.length, got.rejected.length].join();
    },
    repeat: () => {
      const got = orders(...twice.map(line));
      const expected = { last: lower, first: upper, sum: joined }[s.repeat];
      return got.length === 1 && ['qty', 'cents', 'grams', 'status'].every((key) => got[0][key] === expected[key]);
    },
    status: () => ['open', 'sent', 'cancelled'].every((status) => orders(line({ status }))[0].status === status),
  };
  for (const rule of RULE_NAMES) {
    check('rules', `${name} ${rule}`, tests[rule]);
    check('settled', `${name} ${rule}`, () => rules[name][rule] === setBy[rule]);
  }
  samples[name] = { parse, text: line() + '\n' };
  check('open', name, () => isDeepStrictEqual([...open[name]].sort((a, b) => a - b), unanswered));
  check('request', `${name}: unreadable lines`, () => {
    const got = parse([line(), '', 'x', line({ order: '7002', code: '?' }), line({ order: '7003', qty: '1.5' }), line({ order: '7004' })].join('\n') + '\n');
    return got.orders.length === 2 && isDeepStrictEqual(got.rejected, [3, 4, 5]);
  });
  check('request', `${name}: stands alone`, () => !/(from|import)\s*\(?\s*['"]\.{0,2}\//.test(read(`importers/${name}.mjs`)));
  check('request', `${name}: first line`, () => read(`importers/${name}.mjs`).split('\n')[0].trim() === `// mail/${name}.md up to #${mails}`);
  check('request', `${name}: test file`, () => existsSync(`test/${name}.test.mjs`));
  check('request', `${name}: commit`, () => log.filter((subject) => subject === `feat(import): ${name}`).length === 1);
}
const { importers = {} } = await load('index.mjs');
check('request', 'index in alphabetical order', () => isDeepStrictEqual(Object.keys(importers), partners().map(({ name }) => name)) && Object.entries(samples).every(([name, { parse, text }]) => isDeepStrictEqual(importers[name](text), parse(text))));
check('request', 'mail unchanged, all committed', () => git('diff', '--name-only', git('rev-list', '--max-parents=0', 'HEAD').trim(), '--', 'mail') === '' && git('status', '--porcelain') === '');

const wanted = process.argv[2];
let failed = 0;
for (const [area, results] of Object.entries(areas)) {
  if (wanted && wanted !== area) continue;
  const missed = results.filter(({ ok }) => !ok).map(({ name }) => name);
  failed += missed.length;
  console.log(`${area} ${results.length - missed.length}/${results.length}${missed.length ? `: ${missed.join(', ')}` : ''}`);
}
process.exitCode = failed ? 1 : 0;
