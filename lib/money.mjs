// Money rules as checks. Two things break an app's business quietly: a page that promises
// something the plan doesn't give, and a plan that costs more to serve than it earns. Both can
// fail the build instead of the month.

/** Every number written in a text, as numbers ("1,000" and "1 000" read as 1000). */
export const numbersIn = (text) =>
  [...text.matchAll(/\d[\d,   ]*(?:\.\d+)?/g)].map((m) => Number(m[0].replace(/[,   ]/g, '')));

/**
 * Checks that every surface (store text, pricing page, paywall) states each plan promise word
 * for word, and that every promise carries the numbers the code enforces.
 *
 * facts:    { plus: [{ id, numbers: [5], text: { en: '5 answers a day' } }], ... }
 * surfaces: [{ name: 'App Store, en', locale: 'en', plan: 'plus', text: '...' }]
 * Returns a list of problems; empty means every promise matches.
 */
export function checkPromises(facts, surfaces) {
  const problems = [];
  for (const [plan, list] of Object.entries(facts)) {
    for (const fact of list) {
      for (const [locale, phrase] of Object.entries(fact.text)) {
        const stated = numbersIn(phrase).sort((a, b) => a - b).join(',');
        const enforced = [...fact.numbers].sort((a, b) => a - b).join(',');
        if (stated !== enforced) {
          problems.push(`${plan}/${fact.id} (${locale}) says ${stated || 'no number'}, the code enforces ${enforced || 'none'}`);
        }
      }
    }
  }
  for (const s of surfaces) {
    for (const fact of facts[s.plan] ?? []) {
      const phrase = fact.text[s.locale];
      if (phrase && !s.text.includes(phrase)) problems.push(`${s.name} is missing or rewords ${s.plan}/${fact.id}: "${phrase}"`);
    }
  }
  return problems;
}

/**
 * Works out what each plan costs at most when a user spends every unit it allows, and checks it
 * against the ceiling you set. Use the worst case, never the average: the user who uses
 * everything is the one who costs you money.
 *
 * allowances: { plus: { answer: 150, voiceMinute: 60 } }   units per month
 * unitCost:   { answer: 0.012, voiceMinute: 0.004 }        dollars per unit
 * ceiling:    { plus: 2.5 }                                 dollars per month
 */
export function checkCeilings(allowances, unitCost, ceiling) {
  const problems = [];
  const worst = {};
  for (const [plan, units] of Object.entries(allowances)) {
    let total = 0;
    for (const [unit, count] of Object.entries(units)) {
      if (!(unit in unitCost)) problems.push(`${plan}: no cost written down for "${unit}"`);
      total += count * (unitCost[unit] ?? 0);
    }
    worst[plan] = Math.round(total * 100) / 100;
    if (!(plan in ceiling)) problems.push(`${plan}: no ceiling set`);
    else if (total > ceiling[plan]) problems.push(`${plan} can cost $${worst[plan]} a month, over its $${ceiling[plan]} ceiling`);
  }
  return { problems, worst };
}

/** Checks the margin: price after the store's cut minus the worst-case cost. */
export function checkMargins(prices, worst, { storeCut = 0.15, minMargin = 0.5 } = {}) {
  const problems = [];
  for (const [plan, price] of Object.entries(prices)) {
    if (!price) continue;
    const net = price * (1 - storeCut);
    const margin = (net - (worst[plan] ?? 0)) / net;
    if (margin < minMargin) problems.push(`${plan}: ${Math.round(margin * 100)}% margin in the worst case, under ${minMargin * 100}%`);
  }
  return problems;
}
