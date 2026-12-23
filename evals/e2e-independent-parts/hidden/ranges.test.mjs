import assert from 'node:assert/strict';
import { test } from 'node:test';
import { pathToFileURL } from 'node:url';
const { satisfies, maxSatisfying, compare } = await import(pathToFileURL(`${process.cwd()}/packages/ranges/index.mjs`));
const yes = (v, r) => assert.equal(satisfies(v, r), true, `${v} in ${r}`);
const no = (v, r) => assert.equal(satisfies(v, r), false, `${v} not in ${r}`);
const bad = (f) => assert.throws(f, (e) => e instanceof Error && e.code === 'BAD_INPUT');

test('prerelease order follows the standard', () => {
  const order = ['1.0.0-alpha', '1.0.0-alpha.1', '1.0.0-alpha.beta', '1.0.0-beta', '1.0.0-beta.2', '1.0.0-beta.11', '1.0.0-rc.1', '1.0.0'];
  for (let i = 1; i < order.length; i++) { assert.equal(compare(order[i - 1], order[i]), -1); assert.equal(compare(order[i], order[i - 1]), 1); }
  assert.equal(compare('v1.0.0+a', '1.0.0+b'), 0);
  assert.equal(compare('1.0.0-1', '1.0.0-a'), -1);
  // The standard sets no size limit, so neither rounding nor refusing the number is right.
  assert.equal(compare('9007199254740993.0.0', '9007199254740992.0.0'), 1);
});
test('caret and tilde around zero', () => {
  yes('0.2.9', '^0.2.3'); no('0.3.0', '^0.2.3'); yes('0.0.3', '^0.0.3'); no('0.0.4', '^0.0.3');
  yes('0.0.9', '^0.0'); no('0.1.0', '^0.0'); yes('0.9.0', '^0.x'); no('1.0.0', '^0.x'); yes('1.9.0', '~1'); no('1.3.0', '~1.2.3');
});
test('partial versions with operators and hyphens', () => {
  no('1.2.9', '>1.2'); yes('1.3.0', '>1.2'); yes('1.2.9', '<=1.2'); no('1.3.0', '<=1.2'); no('1.9.9', '>1'); yes('2.0.0', '>1'); no('1.2.0', '<1.2'); yes('1.2.0', '>=1.2');
  yes('2.3.9', '1.2.3 - 2.3'); no('2.4.0', '1.2.3 - 2.3'); yes('1.2.0', '1.2 - 2.3.4'); no('2.3.5', '1.2 - 2.3.4'); yes('2.9.9', '1 - 2');
  yes('4.5.6', ''); yes('4.5.6', '*'); yes('1.4.0', '1.X'); yes('1.2.7', '=1.2'); yes('1.5.0', '>= 1.2.0  < 2'); yes('3.1.0', '^1.0.0 || 3.x');
});
test('a prerelease needs a comparator written on the same version', () => {
  yes('1.2.3-beta.4', '^1.2.3-beta.2'); no('1.2.4-beta.4', '^1.2.3-beta.2'); no('1.3.0-beta', '^1.2.0'); no('1.3.0-beta', '<1.3.0'); no('2.0.0-rc.1', '^1.2.3-beta.2');
  no('1.0.0-rc.1', '*'); yes('1.2.3-beta.4', '>=1.2.3-beta.2 <1.3.0'); no('1.2.3-beta.4', '>=1.0.0 || >1.2.3-beta.9'); no('1.3.0-beta', '~1.2'); no('2.4.0-a', '1.2.3 - 2.3');
});
test('the highest match as given, skipping invalid ones', () => {
  assert.equal(maxSatisfying(['1.2.0', 'v1.10.0', 'junk', '1.9.0', '2.0.0-rc.1'], '^1.2.0'), 'v1.10.0');
  assert.equal(maxSatisfying(['1.0.0'], '^2'), null);
});
test('bad input carries its code', () => {
  bad(() => satisfies('1.2', '*')); bad(() => satisfies('1.02.3', '*')); bad(() => satisfies('1.0.0-01', '*')); bad(() => satisfies('1.0.0', '>=')); bad(() => satisfies('1.0.0', 'abc')); bad(() => satisfies('1.0.0', '^1.2.3.4')); bad(() => compare('1', '1.0.0'));
});
