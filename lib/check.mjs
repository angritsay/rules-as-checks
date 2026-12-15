import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { codeLines, copyOf } from './copy.mjs';

const BINARY = /\.(png|jpe?g|webp|gif|ico|ttf|otf|woff2?|mp3|m4a|wav|mp4|mov|pdf|zip)$/i;
export const GENERATED = /(^|\/)(build|dist|node_modules|\.next|\.expo|Pods|DerivedData|coverage)\//;

/** Turns a glob-ish list of folders or a function into a file filter. */
export function appliesTo(applies) {
  if (typeof applies === 'function') return applies;
  if (!applies) return () => true;
  const list = [].concat(applies);
  return (f) => list.some((p) => (p instanceof RegExp ? p.test(f) : f.startsWith(p)));
}

const firstMatch = (re, text) => {
  re.lastIndex = 0;
  return text.match(re)?.[0] ?? null;
};

/**
 * A rule can say `copyMatch` / `codeMatch` (a RegExp) for the common case, or `copy(piece)` /
 * `code(file, lines)` (functions) for anything smarter.
 */
export function checkFile(file, source, rules) {
  const out = [];
  const mine = rules.filter((r) => appliesTo(r.applies)(file) && !appliesTo(r.except ?? (() => false))(file));
  if (!mine.length) return out;
  const pieces = mine.some((r) => r.copy || r.copyMatch) ? copyOf(file, source) : [];
  const lines = mine.some((r) => r.code || r.codeMatch) ? codeLines(file, source) : [];
  for (const rule of mine) {
    for (const p of pieces) {
      const found = rule.copyMatch ? firstMatch(rule.copyMatch, p.text) : rule.copy?.(p);
      if (found) out.push({ rule, file, line: p.line, found });
    }
    if (rule.codeMatch) {
      lines.forEach((text, i) => {
        const found = firstMatch(rule.codeMatch, text);
        if (found) out.push({ rule, file, line: i + 1, found });
      });
    }
    if (rule.code) for (const h of rule.code(file, lines)) out.push({ rule, file, ...h });
  }
  return out;
}

export function trackedFiles(root) {
  return execSync('git ls-files -z', { cwd: root, maxBuffer: 64 << 20 }).toString().split('\0').filter(Boolean);
}

export function checkFiles(root, files, rules) {
  const generatedRule = rules.find((r) => r.id === 'no-generated-files');
  const out = generatedRule
    ? files.filter((f) => GENERATED.test(f)).map((file) => ({ rule: generatedRule, file, line: 0, found: 'tracked build output' }))
    : [];
  for (const file of files) {
    if (BINARY.test(file) || GENERATED.test(file)) continue;
    let source;
    try {
      source = readFileSync(join(root, file), 'utf8');
    } catch {
      continue;
    }
    out.push(...checkFile(file, source, rules));
  }
  return out;
}

export function report(findings, show = 40) {
  const byRule = new Map();
  for (const f of findings) byRule.set(f.rule.id, [...(byRule.get(f.rule.id) ?? []), f]);
  const lines = [];
  for (const [id, list] of byRule) {
    const { why, fix } = list[0].rule;
    lines.push(`\n✖ ${id} (${list.length})`, `  Why: ${why}`, `  Fix: ${fix}`);
    for (const f of list.slice(0, show)) lines.push(`  ${f.file}${f.line ? `:${f.line}` : ''}  ${String(f.found).slice(0, 80)}`);
    if (list.length > show) lines.push(`  … and ${list.length - show} more`);
  }
  return lines.join('\n');
}
