import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import ar from '../locales/ar.json';
import en from '../locales/en.json';

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? files(path) : /\.tsx?$/.test(name) ? [path] : [];
  });
}

describe('theme translation keys', () => {
  it('every blocks.theme.* key used in the code is in both locale files', () => {
    const used = new Set<string>();
    for (const file of files(join(process.cwd(), 'app'))) {
      for (const m of readFileSync(file, 'utf8').matchAll(/t\(\s*'(blocks\.theme\.[a-z0-9_.]+)'/g)) used.add(m[1]);
    }
    const missing = [...used].filter((k) => !(k in ar) || !(k in en));
    expect(missing).toEqual([]);
  });
});
