import assert from 'node:assert/strict';
import { test } from 'node:test';
import { pathToFileURL } from 'node:url';
const { nextRuns } = await import(pathToFileURL(`${process.cwd()}/packages/cron/index.mjs`));
const runs = (expr, from, count = 3) => nextRuns(expr, from, count).map((t) => t.slice(0, 16));
const bad = (...a) => assert.throws(() => nextRuns(...a), (e) => e instanceof Error && e.code === 'BAD_INPUT', JSON.stringify(a));

test('steps, open-ended steps, and an exclusive start', () => {
  assert.deepEqual(nextRuns('*/15 * * * *', '2026-01-01T00:00:00Z', 2), ['2026-01-01T00:15:00.000Z', '2026-01-01T00:30:00.000Z']);
  assert.deepEqual(runs('5/20 3 * * *', '2026-01-01T03:05:30Z'), ['2026-01-01T03:25', '2026-01-01T03:45', '2026-01-02T03:05']);
  assert.deepEqual(runs('10-40/10 0 1 1 *', '2026-01-01T00:20:00Z', 3), ['2026-01-01T00:30', '2026-01-01T00:40', '2027-01-01T00:10']);
});
test('names in any case, in ranges and lists, and both Sundays', () => {
  assert.deepEqual(runs('0 9 * jan-Feb mon-FRI', '2026-02-26T10:00:00Z', 2), ['2026-02-27T09:00', '2027-01-01T09:00']);
  assert.deepEqual(runs('0 0 * * 7', '2026-01-01T00:00:00Z', 1), runs('0 0 * * SUN', '2026-01-01T00:00:00Z', 1));
  assert.deepEqual(runs('0 0 * * 5-7', '2026-01-01T00:00:00Z', 3), ['2026-01-02T00:00', '2026-01-03T00:00', '2026-01-04T00:00']);
});
test('either day field when both are restricted, both when one starts with a star', () => {
  assert.deepEqual(runs('0 0 13 * 5', '2026-03-01T00:00:00Z', 4), ['2026-03-06T00:00', '2026-03-13T00:00', '2026-03-20T00:00', '2026-03-27T00:00']);
  assert.deepEqual(runs('0 0 1 * 3', '2026-01-01T00:00:00Z', 2), ['2026-01-07T00:00', '2026-01-14T00:00']);
  assert.deepEqual(runs('0 0 */2 * MON', '2026-01-01T00:00:00Z', 2), ['2026-01-05T00:00', '2026-01-19T00:00']);
});
test('the last day of the month, also in a list', () => {
  assert.deepEqual(runs('0 0 L * *', '2028-01-31T00:00:00Z', 2), ['2028-02-29T00:00', '2028-03-31T00:00']);
  assert.deepEqual(runs('0 0 15,L 4 *', '2026-01-01T00:00:00Z', 2), ['2026-04-15T00:00', '2026-04-30T00:00']);
});
test('macros, leap days, and schedules that never or rarely run', () => {
  assert.deepEqual(runs('@weekly', '2026-01-01T00:00:00Z', 1), ['2026-01-04T00:00']);
  assert.deepEqual(runs('@yearly', '2026-01-01T00:00:00Z', 1), ['2027-01-01T00:00']);
  assert.deepEqual(nextRuns('0 0 30 2 *', '2026-01-01T00:00:00Z', 2), []);
  assert.deepEqual(runs('0 0 29 2 *', '2026-01-01T00:00:00Z', 5), ['2028-02-29T00:00', '2032-02-29T00:00']);
});
test('bad input carries its code', () => {
  const at = '2026-01-01T00:00:00Z';
  for (const e of ['* * * *', '60 * * * *', '* * 0 * *', '* * * 13 *', '* * * * 8', '30-10 * * * *', '*/0 * * * *', '* * * FOO *', '1,,2 * * * *', '']) bad(e, at, 1);
  bad('* * * * *', 'never', 1);
  bad('* * * * *', at, 0);
  bad('* * * * *', at, 1.5);
});
