/**
 * Theme preset — the one file that sets a theme's look.
 *
 * Every theme built from this core ships its own copy of this file (and of
 * `app/styles/theme.scss` for anything a token can't say). The preset holds:
 *  - design tokens: palette, fonts, radius scale, shadows, section spacing;
 *  - variant switches: header, product card, hero, footer, section titles, buttons.
 *
 * At runtime `resolvePreset()` merges the merchant's overrides from `twilight.json`
 * (`theme_*` settings) over these defaults, and `presetCss()` turns the result into CSS
 * custom properties (`--t-*`, plus the engine's `--color-primary*` when the theme palette
 * drives the primary colour). `ThemeLayout` renders that CSS on the server and puts the
 * variant classes on `.app-inner`, so the first paint is already final (no layout shift).
 *
 * Pure TypeScript, no React: tested on its own (`tests/preset.test.ts`).
 */

export type HeaderVariant = 'classic' | 'centered' | 'overlay';
export type CardVariant = 'standard' | 'minimal' | 'boxed' | 'overlay';
export type HeroVariant = 'full' | 'split' | 'editorial';
export type FooterVariant = 'columns' | 'centered';
export type RadiusScale = 'none' | 'sm' | 'md' | 'lg' | 'pill';
export type ShadowStyle = 'none' | 'soft' | 'crisp' | 'lifted';
export type Density = 'compact' | 'comfortable' | 'airy';
export type TitleStyle = 'plain' | 'underline' | 'centered' | 'eyebrow';
export type ButtonStyle = 'solid' | 'outline' | 'pill';
export type Tone = 'light' | 'dark';

export interface Palette {
  /** Brand colour: buttons, links, active states. */
  primary: string;
  /** Supporting colour: badges, secondary buttons, section bands. */
  secondary: string;
  /** Highlight colour: prices on sale, small accents, focus ring. */
  accent: string;
  /** Page background. */
  surface: string;
  /** Alternate band background (cards on boxed layouts, feature bands). */
  surfaceAlt: string;
  /** Body text. */
  text: string;
  /** Secondary text (captions, meta). Must still pass 4.5:1 on `surface`. */
  muted: string;
  /** Hairlines and card borders. */
  border: string;
  /** Header bar background and text. */
  headerBg: string;
  headerText: string;
  /** Footer background and text. */
  footerBg: string;
  footerText: string;
}

export interface ThemePreset {
  /** The theme's slug (also a class on `.app-inner`: `theme--<id>`). */
  id: string;
  palette: Palette;
  font: {
    /**
     * Font stacks. The merchant's font (Salla's «fonts» feature, `--font-main`) always comes
     * first, so the store's own choice wins; the rest is the fallback while it loads.
     */
    body: string;
    heading: string;
    /** The Arabic web font this theme is designed with (README tells the merchant to pick it). */
    recommended: string;
    /** Heading weight and letter spacing. */
    headingWeight: number;
    headingTracking: string;
    /** Base size scale for headings (1 = default). */
    scale: number;
  };
  radius: RadiusScale;
  shadow: ShadowStyle;
  density: Density;
  header: HeaderVariant;
  /** Header bar colour tone; `dark` uses `headerBg`/`headerText` for a dark bar. */
  headerTone: Tone;
  card: CardVariant;
  hero: HeroVariant;
  footer: FooterVariant;
  titles: TitleStyle;
  buttons: ButtonStyle;
}

/* ===================================================================== */
/* This theme's preset — edit here.                                      */
/* ===================================================================== */

export const PRESET: ThemePreset = {
  id: 'oud',
  palette: {
    // Oud wood near-black for buttons, antique gold for accents, warm ivory page.
    primary: '#1c1612',
    secondary: '#efe6d8',
    accent: '#a87b2c',
    surface: '#f7f2ea',
    surfaceAlt: '#efe6d8',
    text: '#1d1712',
    muted: '#5e5145',
    border: '#e2d6c3',
    headerBg: '#14100d',
    headerText: '#f3ead8',
    footerBg: '#14100d',
    footerText: '#e8dcc6',
  },
  font: {
    body: "var(--font-main, 'Noto Kufi Arabic'), system-ui, sans-serif",
    // A serif Arabic display face when the merchant picks one (Amiri), else the store font.
    heading: "'Amiri', var(--font-main, 'Noto Kufi Arabic'), serif",
    recommended: 'Amiri (العناوين) + Noto Kufi Arabic (النصوص)',
    headingWeight: 700,
    headingTracking: '0',
    scale: 1.08,
  },
  radius: 'sm',
  shadow: 'lifted',
  density: 'airy',
  header: 'overlay',
  headerTone: 'dark',
  card: 'minimal',
  hero: 'full',
  footer: 'centered',
  titles: 'centered',
  buttons: 'solid',
};

/* ===================================================================== */
/* Engine — the same in every theme.                                     */
/* ===================================================================== */

export const HEADER_VARIANTS: readonly HeaderVariant[] = ['classic', 'centered', 'overlay'];
export const CARD_VARIANTS: readonly CardVariant[] = ['standard', 'minimal', 'boxed', 'overlay'];
export const HERO_VARIANTS: readonly HeroVariant[] = ['full', 'split', 'editorial'];
export const FOOTER_VARIANTS: readonly FooterVariant[] = ['columns', 'centered'];
export const RADIUS_SCALES: readonly RadiusScale[] = ['none', 'sm', 'md', 'lg', 'pill'];
export const DENSITIES: readonly Density[] = ['compact', 'comfortable', 'airy'];
export const SHADOWS: readonly ShadowStyle[] = ['none', 'soft', 'crisp', 'lifted'];

/** A dropdown setting's value: a plain string, or `[{ value }]` / `{ value }`. */
export function settingValue(raw: unknown): string | undefined {
  const first = Array.isArray(raw) ? raw[0] : raw;
  if (typeof first === 'string') return first;
  const v = (first as { value?: unknown } | null | undefined)?.value;
  return typeof v === 'string' ? v : undefined;
}

/** `raw` when it is one of `allowed`, else `fallback`. */
export function pick<T extends string>(raw: unknown, allowed: readonly T[], fallback: T): T {
  const v = settingValue(raw);
  return v && (allowed as readonly string[]).includes(v) ? (v as T) : fallback;
}

const HEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;

/** A `#rgb`/`#rrggbb` colour setting, normalised to `#rrggbb`, else `fallback`. */
export function hexOr(raw: unknown, fallback: string): string {
  const v = typeof raw === 'string' ? raw.trim() : '';
  if (!HEX.test(v)) return fallback;
  return v.length === 4
    ? `#${v[1]}${v[1]}${v[2]}${v[2]}${v[3]}${v[3]}`.toLowerCase()
    : v.toLowerCase();
}

function rgb(hex: string): [number, number, number] {
  const h = hexOr(hex, '#000000').slice(1);
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}

const toHex = (n: number) =>
  Math.max(0, Math.min(255, Math.round(n)))
    .toString(16)
    .padStart(2, '0');

/** Mixes `hex` toward `target` by `amount` (0–1). */
export function mix(hex: string, target: string, amount: number): string {
  const a = rgb(hex);
  const b = rgb(target);
  return `#${a.map((c, i) => toHex(c + (b[i] - c) * amount)).join('')}`;
}

/** WCAG relative luminance. */
export function luminance(hex: string): number {
  const [r, g, b] = rgb(hex).map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast ratio between two colours (1–21). */
export function contrast(a: string, b: string): number {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/** White or near-black, whichever reads better on `bg`. */
export function readableOn(bg: string): string {
  return contrast(bg, '#ffffff') >= contrast(bg, '#111111') ? '#ffffff' : '#111111';
}

/**
 * `fg` when it reaches `min` contrast on `bg`; otherwise `fg` pushed toward black or white
 * (whichever is further from `bg`) until it does. Keeps merchant colours readable.
 */
export function ensureContrast(fg: string, bg: string, min = 4.5): string {
  if (contrast(fg, bg) >= min) return hexOr(fg, '#111111');
  const target = luminance(bg) > 0.4 ? '#000000' : '#ffffff';
  for (let i = 1; i <= 20; i++) {
    const c = mix(fg, target, i / 20);
    if (contrast(c, bg) >= min) return c;
  }
  return target;
}

/** The preset after the merchant's `theme_*` settings, plus derived colours. */
export interface ResolvedPreset extends ThemePreset {
  /** Whether `--color-primary*` comes from the theme palette (else the store's own colour). */
  themePrimary: boolean;
  derived: {
    primaryDark: string;
    primaryLight: string;
    onPrimary: string;
    onSecondary: string;
    onAccent: string;
    /** `accent` made readable as text on `surface`. */
    accentText: string;
    /** `primary` made readable as text (links) on `surface`. */
    primaryText: string;
    mutedText: string;
  };
}

type Settings = Record<string, unknown> | null | undefined;

export function resolvePreset(preset: ThemePreset, settings: Settings): ResolvedPreset {
  const s = settings ?? {};
  const p = preset.palette;
  const palette: Palette = {
    ...p,
    primary: hexOr(s.theme_primary_color, p.primary),
    secondary: hexOr(s.theme_secondary_color, p.secondary),
    accent: hexOr(s.theme_accent_color, p.accent),
    surface: hexOr(s.theme_surface_color, p.surface),
    text: hexOr(s.theme_text_color, p.text),
    headerBg: hexOr(s.theme_header_bg, p.headerBg),
    footerBg: hexOr(s.theme_footer_bg, p.footerBg),
  };
  // Text colours that the merchant can't break: header/footer text follow their background.
  palette.headerText = ensureContrast(
    s.theme_header_bg ? readableOn(palette.headerBg) : p.headerText,
    palette.headerBg
  );
  palette.footerText = ensureContrast(
    s.theme_footer_bg ? readableOn(palette.footerBg) : p.footerText,
    palette.footerBg
  );
  palette.text = ensureContrast(palette.text, palette.surface, 7);
  palette.muted = ensureContrast(p.muted, palette.surface);

  const headerTone: Tone = luminance(palette.headerBg) < 0.25 ? 'dark' : 'light';

  return {
    ...preset,
    palette,
    radius: pick(s.theme_radius, RADIUS_SCALES, preset.radius),
    density: pick(s.theme_density, DENSITIES, preset.density),
    shadow: pick(s.theme_shadow, SHADOWS, preset.shadow),
    header: pick(s.theme_header_style, HEADER_VARIANTS, preset.header),
    headerTone,
    card: pick(s.theme_card_style, CARD_VARIANTS, preset.card),
    footer: pick(s.footer_layout, FOOTER_VARIANTS, preset.footer),
    themePrimary: settingValue(s.theme_color_source) !== 'store',
    derived: {
      primaryDark: mix(palette.primary, '#000000', 0.18),
      primaryLight: mix(palette.primary, '#ffffff', 0.88),
      onPrimary: readableOn(palette.primary),
      onSecondary: readableOn(palette.secondary),
      onAccent: readableOn(palette.accent),
      accentText: ensureContrast(palette.accent, palette.surface),
      primaryText: ensureContrast(palette.primary, palette.surface),
      mutedText: palette.muted,
    },
  };
}

const RADII: Record<RadiusScale, [string, string, string, string]> = {
  //            small   default  large   buttons
  none: ['0px', '0px', '0px', '0px'],
  sm: ['4px', '6px', '10px', '6px'],
  md: ['8px', '12px', '18px', '10px'],
  lg: ['12px', '18px', '28px', '14px'],
  pill: ['12px', '20px', '32px', '999px'],
};

const SHADOW_CSS: Record<ShadowStyle, [string, string]> = {
  none: ['none', 'none'],
  soft: ['0 4px 18px rgb(17 24 39 / 0.06)', '0 18px 40px rgb(17 24 39 / 0.10)'],
  crisp: ['0 1px 0 rgb(17 24 39 / 0.08), 0 0 0 1px rgb(17 24 39 / 0.06)', '0 2px 0 rgb(17 24 39 / 0.10), 0 0 0 1px rgb(17 24 39 / 0.08)'],
  lifted: ['0 10px 30px -12px rgb(17 24 39 / 0.25)', '0 28px 60px -20px rgb(17 24 39 / 0.35)'],
};

const DENSITY: Record<Density, [string, string]> = {
  //               section gap                 grid gap
  compact: ['clamp(1.5rem, 3vw, 2.25rem)', '0.75rem'],
  comfortable: ['clamp(2.25rem, 5vw, 3.75rem)', '1rem'],
  airy: ['clamp(3rem, 7vw, 6rem)', '1.5rem'],
};

/** CSS custom properties for a resolved preset (a `:root` rule, server-rendered). */
export function presetCss(r: ResolvedPreset): string {
  const p = r.palette;
  const d = r.derived;
  const [rs, rd, rl, rb] = RADII[r.radius];
  const [sh, shl] = SHADOW_CSS[r.shadow];
  const [gap, grid] = DENSITY[r.density];
  // With «store colour» the brand colour is the engine's `--color-primary*` (set from the
  // store's identity), so every `--t-primary*` token follows it.
  const store = !r.themePrimary;
  const vars: Record<string, string> = {
    '--t-primary': store ? 'var(--color-primary)' : p.primary,
    '--t-primary-dark': store ? 'var(--color-primary-dark)' : d.primaryDark,
    '--t-primary-light': store ? 'var(--color-primary-light)' : d.primaryLight,
    '--t-on-primary': store ? 'var(--color-primary-reverse)' : d.onPrimary,
    '--t-primary-text': store ? 'var(--color-primary)' : d.primaryText,
    '--t-secondary': p.secondary,
    '--t-on-secondary': d.onSecondary,
    '--t-accent': p.accent,
    '--t-on-accent': d.onAccent,
    '--t-accent-text': d.accentText,
    '--t-surface': p.surface,
    '--t-surface-alt': p.surfaceAlt,
    '--t-text': p.text,
    '--t-muted': d.mutedText,
    '--t-border': p.border,
    '--t-header-bg': p.headerBg,
    '--t-header-text': p.headerText,
    '--t-footer-bg': p.footerBg,
    '--t-footer-text': p.footerText,
    '--t-font-body': r.font.body,
    '--t-font-heading': r.font.heading,
    '--t-heading-weight': String(r.font.headingWeight),
    '--t-heading-tracking': r.font.headingTracking,
    '--t-heading-scale': String(r.font.scale),
    '--t-radius-sm': rs,
    '--t-radius': rd,
    '--t-radius-lg': rl,
    '--t-radius-btn': rb,
    '--t-shadow': sh,
    '--t-shadow-lg': shl,
    '--t-section-gap': gap,
    '--t-grid-gap': grid,
  };
  const body = Object.entries(vars)
    .map(([k, v]) => `${k}:${v}`)
    .join(';');
  // The engine sets the store's colour on <html>; `!important` lets the theme palette win
  // only when the merchant left «colours» on «theme palette».
  const primary = r.themePrimary
    ? `;--color-primary:${p.primary} !important;--color-primary-dark:${d.primaryDark} !important;--color-primary-light:${d.primaryLight} !important;--color-primary-reverse:${d.onPrimary} !important`
    : '';
  // The radius every Twilight web component reads.
  return `:root{${body};--s-radius:${rd}${primary}}`;
}

/** Classes for `.app-inner` that switch the CSS variants (`styles/04-components/preset.scss`). */
export function presetClasses(r: ResolvedPreset): string {
  return [
    `theme--${r.id}`,
    `t-card--${r.card}`,
    `t-header--${r.header}`,
    `t-header-tone--${r.headerTone}`,
    `t-footer--${r.footer}`,
    `t-titles--${r.titles}`,
    `t-buttons--${r.buttons}`,
    `t-density--${r.density}`,
    `t-radius--${r.radius}`,
    r.themePrimary ? 't-primary--theme' : 't-primary--store',
  ].join(' ');
}
