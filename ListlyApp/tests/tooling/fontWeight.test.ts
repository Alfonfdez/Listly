import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';

// Shared weights live in constants/typography.ts; raw numeric fontWeight
// literals drift from the roles and bypass the shared map.
const APP_ROOT = process.env.LISTLY_APP_ROOT ?? process.cwd();
const SRC_DIR = path.join(APP_ROOT, 'src');
const RAW_WEIGHT = /fontWeight:\s*'[0-9]{3}'/;

function sourceFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...sourceFiles(full));
    else if (/\.(ts|tsx)$/.test(entry.name)) out.push(full);
  }
  return out;
}

describe('font weights', () => {
  it('uses FONT_WEIGHT roles instead of raw numeric font weights', () => {
    const offenders: string[] = [];
    for (const file of sourceFiles(SRC_DIR)) {
      const lines = readFileSync(file, 'utf8').split(/\r?\n/);
      lines.forEach((line, index) => {
        if (RAW_WEIGHT.test(line)) {
          offenders.push(`${path.relative(APP_ROOT, file)}:${index + 1}`);
        }
      });
    }

    expect(
      offenders,
      `Use FONT_WEIGHT.<role> instead of the literal weight:\n${offenders.join('\n')}`,
    ).toEqual([]);
  });
});
