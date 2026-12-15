import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';

// Shared roles live in constants/typography.ts. A literal in the mapped range
// drifts from that scale the next time the design changes, so keep them out of
// the source; one-off sizes outside the map are still allowed.
const APP_ROOT = process.env.LISTLY_APP_ROOT ?? process.cwd();
const SRC_DIR = path.join(APP_ROOT, 'src');
const MAPPED_LITERAL = /\bfs\((11|12|13|14|15|16|17|18|24)\)/;

function sourceFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...sourceFiles(full));
    else if (/\.(ts|tsx)$/.test(entry.name)) out.push(full);
  }
  return out;
}

describe('type scale', () => {
  it('uses TYPE_SCALE instead of the mapped font-size literals', () => {
    const offenders: string[] = [];
    for (const file of sourceFiles(SRC_DIR)) {
      const lines = readFileSync(file, 'utf8').split(/\r?\n/);
      lines.forEach((line, index) => {
        if (MAPPED_LITERAL.test(line)) {
          offenders.push(`${path.relative(APP_ROOT, file)}:${index + 1}`);
        }
      });
    }

    expect(
      offenders,
      `Use fs(TYPE_SCALE.<role>) instead of the literal size:\n${offenders.join('\n')}`,
    ).toEqual([]);
  });
});
