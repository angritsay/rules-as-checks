// Runs the money checks for Tidepool: promises match the code, and no plan can cost more than
// its ceiling. `node examples/tidepool/money.check.mjs`
import { readFileSync } from 'node:fs';

import { checkCeilings, checkMargins, checkPromises } from '../../lib/money.mjs';
import { ALLOWANCES, CEILING, FACTS, PRICE, UNIT_COST } from './plans.mjs';

const store = readFileSync(new URL('./store/app-store-en.txt', import.meta.url), 'utf8');
const surfaces = ['free', 'plus'].map((plan) => ({ name: 'App Store (en)', locale: 'en', plan, text: store }));

const promises = checkPromises(FACTS, surfaces);
const { problems: costs, worst } = checkCeilings(ALLOWANCES, UNIT_COST, CEILING);
const margins = checkMargins(PRICE, worst);
const all = [...promises, ...costs, ...margins];

console.log('Worst-case cost a month:', Object.entries(worst).map(([p, c]) => `${p} $${c}`).join(', '));
if (all.length) {
  console.log(all.map((p) => `✖ ${p}`).join('\n'));
  process.exit(1);
}
console.log('✓ Every promise matches the code, every plan is under its ceiling.');
