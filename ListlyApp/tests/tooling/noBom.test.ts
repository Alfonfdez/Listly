import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';

// PowerShell 5.1 writes a UTF-8 BOM with `Set-Content -Encoding utf8`, which
// breaks Expo's JSON readers and can slip into docs unnoticed. Source files are
// covered by ESLint's `unicode-bom`; this test also covers JSON/Markdown/config.
const APP_ROOT = process.env.LISTLY_APP_ROOT ?? process.cwd();
const REPO_ROOT = path.resolve(APP_ROOT, '..');

const TEXT_EXTENSIONS = new Set([
  '.ts',
  '.tsx',
  '.js',
  '.mjs',
  '.cjs',
  '.json',
  '.jsonc',
  '.md',
  '.yml',
  '.yaml',
  '.sql',
  '.html',
  '.css',
  '.ps1',
  '.sh',
]);
const ROOT_TEXT_FILES = new Set(['.easignore', '.editorconfig', '.gitignore']);
const SKIP_DIRS = new Set([
  'node_modules',
  'android',
  'ios',
  '.git',
  '.expo',
  'dist',
  'build',
  'images',
]);

function collectTextFiles(dir: string, found: string[] = []): string[] {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) collectTextFiles(full, found);
      continue;
    }
    const isText = TEXT_EXTENSIONS.has(path.extname(entry.name).toLowerCase())
      || (dir === REPO_ROOT && ROOT_TEXT_FILES.has(entry.name));
    if (isText) found.push(full);
  }
  return found;
}

function hasBom(file: string): boolean {
  const bytes = readFileSync(file);
  return bytes.length >= 3 && bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf;
}

describe('file encoding', () => {
  it('has no UTF-8 BOM in source, config or docs', () => {
    const withBom = collectTextFiles(REPO_ROOT)
      .filter(hasBom)
      .map(file => path.relative(REPO_ROOT, file));
    expect(withBom).toEqual([]);
  });
});
