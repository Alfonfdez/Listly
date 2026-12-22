import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';

// Shared glyph names live in constants/icons.ts (plus the list icon palette).
// Raw literals bypass that map and drift when a glyph is renamed or reused.
const APP_ROOT = process.env.LISTLY_APP_ROOT ?? process.cwd();
const SRC_DIR = path.join(APP_ROOT, 'src');
const ALLOWED_FILES = new Set(['src/constants/icons.ts', 'src/constants/listIcons.ts']);

const RAW_ICON_PATTERNS = [
  /<Ionicons[^>]*\bname\s*=\s*(?:"[^"]+"|'[^']+'|\{\s*["'][^"']+["']\s*\})/,
  /\b(?:icon|pinIcon)\s*[:=]\s*["'][^"']+["']/,
  /\bicon\(\s*["'][^"']+["']\s*\)/,
];

/** Line numbers containing raw icon literals in JSX or object values. */
export function rawIconLiterals(source: string): number[] {
  const hits: number[] = [];
  source.split(/\r?\n/).forEach((line, index) => {
    if (RAW_ICON_PATTERNS.some(pattern => pattern.test(line))) {
      hits.push(index + 1);
    }
  });
  return hits;
}

function sourceFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...sourceFiles(full));
    else if (/\.(ts|tsx)$/.test(entry.name)) out.push(full);
  }
  return out;
}

describe('icon literals', () => {
  it('flags raw glyph names in JSX and icon fields', () => {
    const source = [
      '<Ionicons name="home" />',
      "const action = { icon: 'star' };",
      "const marker = icon('moon');",
      "const pinIcon = 'star';",
      "<Ionicons name={'sunny'} />",
      '<Ionicons name={ICONS.home} />',
      'const action = { icon: ICONS.move };',
    ].join('\n');

    expect(rawIconLiterals(source)).toEqual([1, 2, 3, 4, 5]);
  });

  it('uses ICONS instead of raw icon literals in src', () => {
    const offenders: string[] = [];
    for (const file of sourceFiles(SRC_DIR)) {
      const relative = path.relative(APP_ROOT, file).replace(/\\/g, '/');
      if (ALLOWED_FILES.has(relative)) continue;
      for (const line of rawIconLiterals(readFileSync(file, 'utf8'))) {
        offenders.push(`${relative}:${line}`);
      }
    }

    expect(
      offenders,
      `Use ICONS.<role> instead of raw icon literals:\n${offenders.join('\n')}`,
    ).toEqual([]);
  });
});
