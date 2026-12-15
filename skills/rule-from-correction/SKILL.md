---
name: rule-from-correction
description: Use right after the user corrects an agent ("never say X", "prices only from the plans file", "no web checkout in the app"), to turn the correction into a check that fails the build instead of a note someone has to remember.
---

# Rule from a correction

A correction said once in chat is forgotten by the next session. Your job is to make it impossible to repeat.

## Steps

1. **Write the rule down in the user's words.** Quote what they said and add today's date. That becomes the rule's `why`. Never invent a reason they didn't give; if the reason isn't clear, ask once.
2. **Pick the strongest place it can live**, in this order, and say which one you chose and why:
   1. A type or an API that makes the mistake impossible (remove the prop, the variant or the function).
   2. A lint rule, for imports and code patterns.
   3. A rule in `rules.config.mjs`: `copyMatch` for words people read, `codeMatch` for code, or `copy` / `code` functions for anything smarter. Set `applies` to the folders it covers and `except` for the one file allowed to break it.
   4. A test, for numbers: plan promises, costs, limits (`lib/money.mjs`).
   5. Judgment. If none of the above can hold it, add it to the "Still judgment" section of `RULES.md` and say so.
3. **Write the `fix`**: what to do instead, in one or two sentences, so the next agent can act on the failure without asking.
4. **Add two tests** to `test/`: one line that must fail and one close line that must pass. The passing line keeps the rule from catching too much.
5. **Run the check on the whole repo.** Fix every hit in the same change. No allowlist "for later".
6. **Add a row to `RULES.md`**: the rule in the user's words with the date, where it is enforced, and what makes it fail.

## Self-check

- [ ] The `why` quotes the user and has a date.
- [ ] The rule lives in the strongest place that can hold it.
- [ ] A failing and a passing test exist, and both pass.
- [ ] The check finds nothing on the repo after your fixes.
- [ ] `RULES.md` has the new row.
