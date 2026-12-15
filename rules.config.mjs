// Copy and code rules. Each one is a correction you made once and never want to make again.
// `why` keeps your words and the date, so nobody has to ask you again. `fix` tells the agent
// what to do instead. Delete the ones you don't want and add your own.

const product = ['src/', 'app/', 'web/', 'store/', 'public/'];

export const RULES = [
  {
    id: 'paywall-never-says-donate',
    why: 'A paid plan is a purchase, not a charity. "Donate" makes people treat the price as optional and confuses App Review.',
    fix: 'Say what they get: "Plus gives you …". If part of the money goes to a cause, say "X% of every plan goes to …".',
    applies: product,
    copyMatch: /\b(donate|donation|tip jar)\b/i,
  },
  {
    id: 'no-forever-promises',
    why: '"Free forever" and "unlimited" are promises your costs can break. When they break, you either lose money or lose trust.',
    fix: 'Write the real limit ("5 answers a day") from the plan list, so the number changes everywhere at once.',
    applies: product,
    copyMatch: /\b(free forever|forever free|unlimited|no limits)\b/i,
  },
  {
    id: 'no-web-checkout-in-ios',
    why: 'Apple rule 3.1.1: inside an iPhone app, digital goods are sold through in-app purchase. A link to web checkout gets the build rejected.',
    fix: 'Sell through in-app purchase in the app. Keep web checkout on the website.',
    applies: ['src/', 'app/'],
    codeMatch: /(checkout\.stripe\.com|buy\.stripe\.com|paypal\.com\/checkout|\/checkout\?)/i,
  },
  {
    id: 'one-place-for-prices',
    why: 'A price typed into a screen goes stale the day you change it. Prices come from the store or one plans file.',
    fix: 'Read the price from the store product, or import it from your plans file.',
    applies: ['src/', 'app/'],
    except: (f) => /plans\.(m?[jt]s)$/.test(f),
    copyMatch: /[$€£]\s?\d+([.,]\d\d)?|\d+([.,]\d\d)?\s?(€|руб|₽)/,
  },
  {
    id: 'no-eyebrow',
    why: 'No small capital labels above headings (Nastia, 21 Nov 2026: they give the work away as AI-made).',
    fix: 'Delete the label and let the heading say it. Put extra information in a quiet line under the heading.',
    applies: product,
    codeMatch: /eyebrow|kicker|overline|text-transform:\s*uppercase|textTransform:\s*['"]uppercase/i,
  },
  {
    id: 'no-em-dash-in-copy',
    why: 'Em dashes are the most common tell of AI-written copy.',
    fix: 'Use a full stop, a comma or a colon.',
    applies: product,
    copyMatch: /\u2014/,
  },
  {
    id: 'no-generated-files',
    why: 'Build output in git gets copied by the next change as if it were source.',
    fix: 'git rm -r --cached the folder and add it to .gitignore.',
    applies: () => false,
  },
];
