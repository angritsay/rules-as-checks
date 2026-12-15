import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkFile } from '../lib/check.mjs';
import { copyOf } from '../lib/copy.mjs';
import { checkCeilings, checkMargins, checkPromises, numbersIn } from '../lib/money.mjs';
import { RULES } from '../rules.config.mjs';

const ids = (file, src) => checkFile(file, src, RULES).map((f) => f.rule.id);

test('comments are not copy', () => {
  assert.deepEqual(ids('src/a.ts', '// never say "donate"\nconst x = 1;'), []);
  assert.deepEqual(ids('src/a.ts', 'const label = "Donate now";'), ['paywall-never-says-donate']);
});

test('JSX text is copy', () => {
  assert.equal(copyOf('src/A.tsx', '<Title>Free forever</Title>')[0].text, 'Free forever');
  assert.deepEqual(ids('src/A.tsx', '<Title>Free forever</Title>'), ['no-forever-promises']);
});

test('files outside the product are not checked', () => {
  assert.deepEqual(ids('docs/notes.md', 'We could say unlimited here.'), []);
});

test('a price may live in the plans file only', () => {
  assert.deepEqual(ids('src/Paywall.tsx', '<Price>$2.99</Price>'), ['one-place-for-prices']);
  assert.deepEqual(ids('src/plans.ts', 'export const label = "$2.99";'), []);
});

test('numbers are read the way people write them', () => {
  assert.deepEqual(numbersIn('up to 1,000 alerts in 30 days'), [1000, 30]);
});

test('a promise with an old number fails', () => {
  const facts = { plus: [{ id: 'alerts', numbers: [120], text: { en: 'up to 100 swim alerts a month' } }] };
  assert.match(checkPromises(facts, [])[0], /says 100, the code enforces 120/);
});

test('a surface that rewords a promise fails', () => {
  const facts = { plus: [{ id: 'alerts', numbers: [120], text: { en: 'up to 120 swim alerts a month' } }] };
  const surfaces = [{ name: 'store', locale: 'en', plan: 'plus', text: '120 alerts' }];
  assert.equal(checkPromises(facts, surfaces).length, 1);
});

test('a plan over its ceiling fails, with the worst case worked out', () => {
  const { problems, worst } = checkCeilings({ plus: { answer: 200 } }, { answer: 0.012 }, { plus: 1.5 });
  assert.equal(worst.plus, 2.4);
  assert.match(problems[0], /over its \$1.5 ceiling/);
});

test('a unit with no cost written down fails', () => {
  assert.match(checkCeilings({ plus: { video: 3 } }, {}, { plus: 1 }).problems[0], /no cost written down/);
});

test('a thin margin fails', () => {
  assert.equal(checkMargins({ plus: 2.99 }, { plus: 2.2 }).length, 1);
  assert.equal(checkMargins({ plus: 2.99 }, { plus: 0.5 }).length, 0);
});
