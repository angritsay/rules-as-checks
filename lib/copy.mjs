// Finds the words people read: string literals in code (comments skipped), string values in
// JSON, and the text lines of Markdown, HTML and plain text. A comment may name a banned
// phrase in order to explain the ban, so comments are never copy.

const CODE = /\.(m?[jt]sx?|cjs|swift|kt|py|rb|go|vue|svelte)$/i;
const JSON_FILE = /\.json$/i;
const TEXT = /\.(md|mdx|txt|html?|strings|ya?ml)$/i;

/** Replaces comments with spaces so offsets and line numbers stay the same. */
export function stripComments(src, hashComments = false) {
  let out = '';
  let i = 0;
  let quote = null;
  while (i < src.length) {
    const c = src[i];
    const n = src[i + 1];
    if (quote) {
      out += c;
      if (c === '\\') { out += n ?? ''; i += 2; continue; }
      if (c === quote) quote = null;
      i++;
      continue;
    }
    if (c === '"' || c === "'" || c === '`') { quote = c; out += c; i++; continue; }
    const line = (c === '/' && n === '/') || (hashComments && c === '#');
    if (line) { while (i < src.length && src[i] !== '\n') { out += ' '; i++; } continue; }
    if (c === '/' && n === '*') {
      while (i < src.length && !(src[i] === '*' && src[i + 1] === '/')) { out += src[i] === '\n' ? '\n' : ' '; i++; }
      out += '  ';
      i += 2;
      continue;
    }
    out += c;
    i++;
  }
  return out;
}

const lineAt = (src, offset) => src.slice(0, offset).split('\n').length;

function literals(file, src) {
  const out = [];
  const re = /(["'`])((?:\\.|(?!\1)[^\\])*)\1/gs;
  for (const m of src.matchAll(re)) {
    const text = m[2].replace(/\\n/g, ' ');
    if (/[\p{L}\p{N}]/u.test(text)) out.push({ file, line: lineAt(src, m.index), text });
  }
  // JSX text between tags: >Some words<
  for (const m of src.matchAll(/>([^<>{}\n]*[\p{L}\p{N}][^<>{}\n]*)</gu)) {
    out.push({ file, line: lineAt(src, m.index), text: m[1].trim() });
  }
  return out;
}

export function copyOf(file, source) {
  if (CODE.test(file)) return literals(file, stripComments(source, /\.(py|rb)$/i.test(file)));
  if (JSON_FILE.test(file)) {
    const out = [];
    for (const m of source.matchAll(/"((?:\\.|[^"\\])*)"\s*(?![\s]*:)/g)) {
      if (/\p{L}/u.test(m[1])) out.push({ file, line: lineAt(source, m.index), text: m[1] });
    }
    return out;
  }
  if (TEXT.test(file)) {
    return source
      .split('\n')
      .map((text, i) => ({ file, line: i + 1, text }))
      .filter((p) => p.text.trim() && !p.text.trimStart().startsWith('```'));
  }
  return [];
}

/** Code with comments removed, split into lines, for rules that read code. */
export function codeLines(file, source) {
  const clean = CODE.test(file) ? stripComments(source, /\.(py|rb)$/i.test(file)) : source;
  return clean.split('\n');
}
