# What is enforced, and where

Copy this file into your app and keep one row per rule. When a rule changes, change its row in the same commit.

| Rule (in your words, with the date) | Enforced by | Fails when |
| --- | --- | --- |
| Never call a plan a donation (example) | `node check.mjs`: `paywall-never-says-donate` | Product copy says "donate", "donation" or "tip jar" |
| Every promise comes from one list (example) | `lib/money.mjs` `checkPromises` | A store text, pricing page or paywall rewords a plan line, or a line states a number the code doesn't enforce |
| No plan may cost more than its ceiling (example) | `lib/money.mjs` `checkCeilings` | A plan used to its last unit costs more than its ceiling, or a unit has no cost written down |

## Still judgment (no check)

- Tone and taste.
- Whether a new kind of promise needs a new line in the plan list.

## Adding a rule

Use the `rule-from-correction` skill, or follow its steps by hand.
