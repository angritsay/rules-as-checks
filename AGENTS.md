# Rules for agents working in this repo

- Node 20+, ES modules, no dependencies. Keep it that way: anyone should be able to copy three files into their app and run them.
- Every rule in `rules.config.mjs` has an `id`, a `why` (whose words and when) and a `fix`. A rule without a `why` is not merged.
- Every change to `lib/` or a rule adds or updates a test in `test/`. Run `npm test` and `npm run example` before you finish; the example must still show its four copy hits and its one promise hit.
- Examples use the made-up app Tidepool only. Never add real apps' plans, prices, costs, keys, user data or people.
- The checker never calls a network or edits files.
- No GitHub Actions workflows.
- Write in plain English: short sentences, no jargon a designer wouldn't use. No em dashes.
