import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';

// `read()` runs a plain query; `write()` wraps the task in a transaction. A
// mutation issued through `read()` is not atomic and, on the single-connection
// web engine, can land inside another caller's open transaction and be rolled
// back while its own promise resolved. Keep the two paths honest.
const APP_ROOT = process.env.LISTLY_APP_ROOT ?? process.cwd();
const REPO_DIR = path.join(APP_ROOT, 'src', 'database', 'repositories');

const WRITE_CALL = /\.(insert|update|delete)\s*\(/;

/** Same length as the source, with comments and string literals blanked out. */
function mask(source: string): string {
  let out = '';
  let i = 0;
  while (i < source.length) {
    const char = source[i];
    const next = source[i + 1];
    if (char === '/' && next === '/') {
      while (i < source.length && source[i] !== '\n') {
        out += ' ';
        i += 1;
      }
      continue;
    }
    if (char === '/' && next === '*') {
      out += '  ';
      i += 2;
      while (i < source.length && !(source[i] === '*' && source[i + 1] === '/')) {
        out += source[i] === '\n' ? '\n' : ' ';
        i += 1;
      }
      out += '  ';
      i += 2;
      continue;
    }
    if (char === "'" || char === '"' || char === '`') {
      const quote = char;
      out += ' ';
      i += 1;
      while (i < source.length) {
        if (source[i] === '\\') {
          out += '  ';
          i += 2;
          continue;
        }
        const done = source[i] === quote;
        out += source[i] === '\n' ? '\n' : ' ';
        i += 1;
        if (done) break;
      }
      continue;
    }
    out += char;
    i += 1;
  }
  return out;
}

function closingBrace(masked: string, openIndex: number): number {
  let depth = 0;
  for (let i = openIndex; i < masked.length; i += 1) {
    if (masked[i] === '{') depth += 1;
    if (masked[i] === '}') {
      depth -= 1;
      if (depth === 0) return i;
    }
  }
  return -1;
}

function lineOf(source: string, index: number): number {
  return source.slice(0, index).split('\n').length;
}

/** Line numbers of mutations found inside a `read(...)` callback body. */
export function writesInsideRead(source: string): number[] {
  const masked = mask(source);
  const hits: number[] = [];
  const call = /\bread\(/g;
  let match = call.exec(masked);
  while (match) {
    const open = masked.indexOf('{', match.index);
    if (open !== -1 && open - match.index < 120) {
      const close = closingBrace(masked, open);
      if (close !== -1 && WRITE_CALL.test(masked.slice(open, close))) {
        hits.push(lineOf(source, match.index));
      }
    }
    match = call.exec(masked);
  }
  return hits;
}

describe('database write path', () => {
  it('detects a mutation inside a read callback', () => {
    const bad = [
      'const rows = read(async db => {',
      '  await db.insert(items).values({});',
      '});',
    ].join('\n');

    expect(writesInsideRead(bad)).toEqual([1]);
  });

  it('ignores reads, comments and string literals', () => {
    const good = [
      'const rows = read(async db => {',
      '  // db.update(items) here would be a bug',
      "  const label = 'db.delete(items)';",
      '  return db.select().from(items).all();',
      '});',
    ].join('\n');

    expect(writesInsideRead(good)).toEqual([]);
  });

  it('keeps every repository mutation on write()', () => {
    const offenders: string[] = [];
    for (const file of readdirSync(REPO_DIR).filter(name => name.endsWith('.ts'))) {
      const source = readFileSync(path.join(REPO_DIR, file), 'utf8');
      for (const line of writesInsideRead(source)) {
        offenders.push(`${file}:${line}`);
      }
    }

    expect(
      offenders,
      `Mutations must run through write()/withTransaction:\n${offenders.join('\n')}`,
    ).toEqual([]);
  });
});
