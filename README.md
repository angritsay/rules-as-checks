# rules-as-checks

**An agent will happily write "unlimited" on your paywall. A check stops it before it ships.**

An app built with AI agents usually loses money in two quiet ways. The first is a broken promise: the store says 120 alerts a month, the code gives 100, and nobody notices until the refunds and one-star reviews come in. The second is cost: a plan that looks fine on average costs more than it earns for the one user who uses everything, and you only find out from the invoice.

This repo turns both into checks that fail the build. It also turns any copy rule you keep repeating to an agent ("never say donate", "no web checkout inside the iPhone app") into a check that prints your reason and the fix next to the file and line.

## See it work first

[`examples/tidepool`](examples/tidepool) is a made-up swimming app with a paywall that has four mistakes, and a store text with an old number in it:

```
$ npm run example

✖ no-forever-promises (1)
  Why: "Free forever" and "unlimited" are promises your costs can break. When they break, you either lose money or lose trust.
  Fix: Write the real limit ("5 answers a day") from the plan list, so the number changes everywhere at once.
  src/Paywall.tsx:6  unlimited
...
Worst-case cost a month: free $0.07, plus $1.08
✖ App Store (en) is missing or rewords plus/alerts: "up to 120 swim alerts a month"
```

Change Plus to 150 coach answers in [`plans.mjs`](examples/tidepool/plans.mjs) and run it again: the store text fails because it still says 60, and Plus fails its $1.50 cost ceiling.

## Start in two minutes

You need Node 20 or newer. Nothing to install.

1. Copy `check.mjs`, `lib/` and `rules.config.mjs` into your app.
2. Delete the rules you don't want in `rules.config.mjs` and set `applies` to the folders that hold your product copy.
3. Run `node check.mjs`. It reads every file git tracks and exits with 1 when anything is found, so it can sit before every build or release.
4. For money: write your plans once, like [`plans.mjs`](examples/tidepool/plans.mjs) (allowances, cost per unit, ceiling, price, promise lines), and call `checkPromises`, `checkCeilings` and `checkMargins` from [`lib/money.mjs`](lib/money.mjs).

With Claude Code, say: "Use the rule-from-correction skill. I just told you never to put a price in a screen." It writes the check, a passing and a failing test, and cleans up what the check finds.

## Where is what

| Path | What it does |
| --- | --- |
| `check.mjs` | Runs your rules over tracked files and prints why and how to fix each hit |
| `rules.config.mjs` | Seven ready rules: no "donate" on a paywall, no "unlimited" or "free forever", no web checkout inside an iPhone app, prices in one place, no capital labels above headings, no em dashes in copy, no build output in git |
| `lib/money.mjs` | Promise check (every surface says each plan line word for word, with the numbers the code enforces), cost ceiling, margin after the store's cut |
| `lib/copy.mjs` | Finds the words people read: strings and JSX text in code, values in JSON, lines in Markdown and HTML. Comments are never copy |
| `skills/rule-from-correction` | Claude skill: turns a correction you just made into a check |
| `RULES.md` | Template for the table of what is enforced and where |
| `examples/tidepool` | A worked example with mistakes to catch |

## The rule behind it

When you correct an agent, ask one question: can this be a check? A note in a prompt is easy to miss and impossible to enforce. Pick the strongest place a rule can live:

1. **A type or an API that makes the mistake impossible.** If the paywall component has no `price` prop, nobody can type a price into it.
2. **A lint rule**, when the mistake is an import or a pattern in code.
3. **A check in `rules.config.mjs`**, for words and patterns across the whole product.
4. **A test**, for numbers: promises, costs, limits.
5. **Judgment**, only for taste. Write it down, but don't pretend a regex can hold it.

Every rule keeps a `why` in your words with the date, so nobody has to ask you again, and a `fix`, so the agent knows what to do instead.

## What it never does

- It never calls a network, an AI model or a paid service. It reads your files and stops.
- It never edits your code. It reports; you or your agent fix.
- It ships no GitHub Actions workflow, so it spends none of your CI minutes. Run it locally or add it to your own pipeline.

## Credits

Made by [Nastia Gritsay](https://github.com/angritsay), a product designer who makes AI-built apps earn. These checks come from [Jingjok](https://jingjok.app), the iPhone app for speaking Thai that I built with agents, where the store text, the pricing page and the paywall all take their plan lines from one list, and the build fails when a plan could cost more than its ceiling.

If a check catches one wrong promise before your users do, a ⭐ helps other makers find it. More kits like this: [my GitHub](https://github.com/angritsay).

Code under MIT, written method under CC BY 4.0. See `LICENSE` and `LICENSE-docs.md`.
