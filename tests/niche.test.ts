import { describe, it, expect } from 'vitest';
import { splitNotes } from '../app/components/home/niche/ScentNotes';
import { NICHE_SECTIONS } from '../app/components/home/niche';
import { PRESET, contrast, resolvePreset } from '../app/preset';
import manifest from '../twilight.json';

describe('Anbar (oud)', () => {
  it('splits notes on Arabic and Latin commas', () => {
    expect(splitNotes('عود، عنبر, مسك\nزعفران')).toEqual(['عود', 'عنبر', 'مسك', 'زعفران']);
    expect(splitNotes('')).toEqual([]);
  });
  it('registers every niche section declared in twilight.json', () => {
    const paths = (manifest.components as { path: string }[]).map((c) => c.path.replace(/^home\./, ''));
    for (const key of Object.keys(NICHE_SECTIONS)) expect(paths).toContain(key);
  });
  it('dark header and footer stay readable', () => {
    const r = resolvePreset(PRESET, {});
    expect(r.headerTone).toBe('dark');
    expect(contrast(r.palette.headerText, r.palette.headerBg)).toBeGreaterThanOrEqual(7);
    expect(contrast(r.palette.footerText, r.palette.footerBg)).toBeGreaterThanOrEqual(7);
  });
});
