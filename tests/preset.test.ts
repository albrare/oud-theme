import { describe, it, expect } from 'vitest';
import {
  PRESET,
  contrast,
  ensureContrast,
  hexOr,
  presetClasses,
  presetCss,
  readableOn,
  resolvePreset,
} from '../app/preset';

describe('preset', () => {
  const r = resolvePreset(PRESET, {});

  it('meets WCAG contrast for text on its surfaces', () => {
    const p = r.palette;
    expect(contrast(p.text, p.surface)).toBeGreaterThanOrEqual(7);
    expect(contrast(p.muted, p.surface)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(p.headerText, p.headerBg)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(p.footerText, p.footerBg)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(r.derived.onPrimary, p.primary)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(r.derived.primaryText, p.surface)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(r.derived.accentText, p.surface)).toBeGreaterThanOrEqual(4.5);
  });

  it('applies merchant overrides and keeps them readable', () => {
    const o = resolvePreset(PRESET, {
      theme_header_style: [{ value: 'centered' }],
      theme_card_style: 'minimal',
      theme_text_color: '#eeeeee',
      theme_header_bg: '#000000',
      theme_primary_color: 'not a colour',
    });
    expect(o.header).toBe('centered');
    expect(o.card).toBe('minimal');
    expect(o.palette.primary).toBe(PRESET.palette.primary);
    expect(contrast(o.palette.text, o.palette.surface)).toBeGreaterThanOrEqual(7);
    expect(o.headerTone).toBe('dark');
    expect(contrast(o.palette.headerText, '#000000')).toBeGreaterThanOrEqual(4.5);
  });

  it('writes tokens and classes', () => {
    expect(presetCss(r)).toContain('--t-primary:');
    expect(presetCss(r)).toContain('--color-primary:');
    expect(presetCss(resolvePreset(PRESET, { theme_color_source: 'store' }))).not.toContain('--color-primary:');
    expect(presetClasses(r)).toContain(`theme--${PRESET.id}`);
  });

  it('colour helpers', () => {
    expect(hexOr('#ABC', '#000000')).toBe('#aabbcc');
    expect(readableOn('#000000')).toBe('#ffffff');
    expect(contrast(ensureContrast('#cccccc', '#ffffff'), '#ffffff')).toBeGreaterThanOrEqual(4.5);
  });
});
