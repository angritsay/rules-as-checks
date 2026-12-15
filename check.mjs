#!/usr/bin/env node
// Runs your rules over every file git tracks and prints each hit with the rule's reason and
// fix. Exit code 1 when anything is found.
//
//   node check.mjs                      rules from ./rules.config.mjs, files from this repo
//   node check.mjs path/to/rules.mjs    another rules file
//   node check.mjs rules.mjs --root ../my-app
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

import { checkFiles, report, trackedFiles } from './lib/check.mjs';

const args = process.argv.slice(2);
const rootAt = args.indexOf('--root');
const root = resolve(rootAt >= 0 ? args[rootAt + 1] : '.');
const rulesPath = resolve(args.find((a, i) => !a.startsWith('--') && i !== rootAt + 1) ?? 'rules.config.mjs');

const { RULES } = await import(pathToFileURL(rulesPath).href);
const findings = checkFiles(root, trackedFiles(root), RULES);

if (findings.length) {
  console.log(report(findings));
  console.log(`\n${findings.length} hit(s) across ${new Set(findings.map((f) => f.rule.id)).size} rule(s).`);
  process.exit(1);
}
console.log(`✓ ${RULES.length} rules, nothing found.`);
