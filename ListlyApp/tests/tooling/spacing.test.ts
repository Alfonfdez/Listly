import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';

// Spacing tokens live in constants/layout.ts; raw non-zero spacing literals
// bypass the scale and drift from the design system.
const APP_ROOT = process.env.LISTLY_APP_ROOT ?? process.cwd();
const SCAN_DIRS = ['components', 'navigation', 'screens']
  .map(dir => path.join(APP_ROOT, 'src', dir));
const SPACING_LITERAL = /\b(?:gap|rowGap|columnGap|padding|paddingTop|paddingBottom|paddingLeft|paddingRight|paddingHorizontal|paddingVertical|margin|marginTop|marginBottom|marginLeft|marginRight|marginHorizontal|marginVertical)\s*:\s*(-?\d+(?:\.\d+)?)/g;

function sourceFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...sourceFiles(full));
    else if (/\.(ts|tsx)$/.test(entry.name)) out.push(full);
  }
  return out;
}

describe('spacing tokens', () => {
  it('uses SPACING instead of raw non-zero spacing literals', () => {
    const offenders: string[] = [];
    for (const dir of SCAN_DIRS) {
      for (const file of sourceFiles(dir)) {
        const lines = readFileSync(file, 'utf8').split(/\r?\n/);
        lines.forEach((line, index) => {
          const trimmed = line.trim();
          if (trimmed.startsWith('//') || trimmed.startsWith('*')) return;
          for (const match of line.matchAll(SPACING_LITERAL)) {
            if (Number(match[1]) !== 0) {
              offenders.push(`${path.relative(APP_ROOT, file)}:${index + 1}`);
            }
          }
        });
      }
    }

    expect(
      offenders,
      `Use SPACING.<role> instead of raw spacing literals:\n${offenders.join('\n')}`,
    ).toEqual([]);
  });
});
