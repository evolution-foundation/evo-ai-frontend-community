export type ThemeMode = 'light' | 'dark';
export type LayoutDirection = 'atelier' | 'studio' | 'modular' | 'translucent';
export type LoginVisualStyle = 'editorial' | 'split' | 'minimal';
export type LogoMarkVariant = 'kaiabi' | 'monogram' | 'geometric';

export interface ActiveThemeConfig {
  id: string;
  name: string;
  slug: string;
  tagline?: string | null;
  brandName: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  glassOpacity: number;
  surfaceStyle: 'translucent' | 'solid';
  loginStyle: LoginVisualStyle;
  logoMark: LogoMarkVariant;
  spotlightEnabled: boolean;
  logoLightUrl?: string | null;
  logoDarkUrl?: string | null;
  faviconUrl?: string | null;
  loginCoverUrl?: string | null;
  isActive?: boolean;
  isSystem?: boolean;
  updatedAt?: string | null;
}

export const THEME_CACHE_KEY = 'kaiabi_active_theme_v1';

export const DEFAULT_ACTIVE_THEME: ActiveThemeConfig = {
  id: 'kaiabi-organico',
  name: 'Kaiabí Orgânico',
  slug: 'kaiabi-organico',
  tagline: 'Botânico, sereno e autoral — assinatura padrão da marca.',
  brandName: 'Kaiabí CRM',
  primaryColor: '#183729',
  secondaryColor: '#E5ECE8',
  accentColor: '#B89662',
  glassOpacity: 0.58,
  surfaceStyle: 'translucent',
  loginStyle: 'editorial',
  logoMark: 'kaiabi',
  spotlightEnabled: true,
  logoLightUrl: null,
  logoDarkUrl: null,
  faviconUrl: null,
  loginCoverUrl: null,
  isActive: true,
  isSystem: true,
};

export interface UiThemePreset {
  id: string;
  name: string;
  tagline: string;
  brandName: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  loginStyle: LoginVisualStyle;
  logoMark: LogoMarkVariant;
  isSystem?: boolean;
}

export interface ComputedThemeTokens {
  canvas: string;
  surface: string;
  surfaceSubtle: string;
  surfaceElevated: string;
  surfaceGlass: string;
  surfaceGlassStrong: string;
  glassBorder: string;
  ambientBackdrop: string;
  sidebarBg: string;
  border: string;
  borderStrong: string;
  text: string;
  textMuted: string;
  primary: string;
  primaryFg: string;
  primarySoft: string;
  primarySoftText: string;
  secondary: string;
  secondaryFg: string;
  accent: string;
  accentFg: string;
  accentSoft: string;
  accentSoftText: string;
  success: string;
  successSoft: string;
  warning: string;
  warningSoft: string;
  danger: string;
  dangerSoft: string;
  contrast: {
    primaryButton: number;
    accentBadge: number;
    bodyText: number;
  };
}

export const DEFAULT_THEME_PRESETS: UiThemePreset[] = [
  {
    id: 'kaiabi-organico',
    name: 'Kaiabí Orgânico',
    tagline: 'Botânico, sereno e autoral — assinatura padrão da marca.',
    brandName: 'Kaiabí CRM',
    primaryColor: '#183729',
    secondaryColor: '#E5ECE8',
    accentColor: '#B89662',
    loginStyle: 'editorial',
    logoMark: 'kaiabi',
    isSystem: true,
  },
  {
    id: 'tinta-terracota',
    name: 'Tinta & Terracota',
    tagline: 'Editorial quente e tátil para clínicas, arquitetura e varejo.',
    brandName: 'Ateliê Forma',
    primaryColor: '#242220',
    secondaryColor: '#EFEAE2',
    accentColor: '#C45D3E',
    loginStyle: 'split',
    logoMark: 'monogram',
    isSystem: true,
  },
  {
    id: 'ardosia-esmeralda',
    name: 'Ardósia & Esmeralda',
    tagline: 'Preciso e sereno para times comerciais de alto volume.',
    brandName: 'Vértice Ops',
    primaryColor: '#1E2D36',
    secondaryColor: '#E9EFF2',
    accentColor: '#1F7A5A',
    loginStyle: 'minimal',
    logoMark: 'geometric',
    isSystem: true,
  },
  {
    id: 'cobalto-cobre',
    name: 'Cobalto Suíço & Cobre',
    tagline: 'Clássico contemporâneo com acento metálico sóbrio.',
    brandName: 'Norte Desk',
    primaryColor: '#17334F',
    secondaryColor: '#EBF0F5',
    accentColor: '#C67B2E',
    loginStyle: 'split',
    logoMark: 'geometric',
    isSystem: true,
  },
  {
    id: 'ameixa-ouro',
    name: 'Ameixa & Ouro Velho',
    tagline: 'Boutique white-label para estética, bem-estar e consultoria.',
    brandName: 'Maison Aura',
    primaryColor: '#3D202C',
    secondaryColor: '#F2ECEE',
    accentColor: '#B6894A',
    loginStyle: 'editorial',
    logoMark: 'monogram',
    isSystem: true,
  },
  {
    id: 'oliva-areia',
    name: 'Oliva & Areia Quente',
    tagline: 'Natural e acolhedor com tons terrosos de baixa fadiga visual.',
    brandName: 'Vereda CRM',
    primaryColor: '#3A4326',
    secondaryColor: '#F1EFE8',
    accentColor: '#C28B37',
    loginStyle: 'editorial',
    logoMark: 'kaiabi',
    isSystem: true,
  },
  {
    id: 'petroleo-coral',
    name: 'Petróleo & Coral Suave',
    tagline: 'Equilíbrio contemporâneo entre profundidade marinha e energia humana.',
    brandName: 'Maré Atendimento',
    primaryColor: '#11414D',
    secondaryColor: '#E6F0F2',
    accentColor: '#D0634D',
    loginStyle: 'split',
    logoMark: 'geometric',
    isSystem: true,
  },
  {
    id: 'grafite-mono',
    name: 'Grafite Monocromático',
    tagline: 'Minimalismo editorial puro — foco total no conteúdo e zero distração.',
    brandName: 'Mono Desk',
    primaryColor: '#18181B',
    secondaryColor: '#F1F1F3',
    accentColor: '#6E6E77',
    loginStyle: 'minimal',
    logoMark: 'monogram',
    isSystem: true,
  },
  {
    id: 'cacau-caramelo',
    name: 'Cacau & Caramelo',
    tagline: 'Calor artesanal inspirado em papelaria fina e hospitalidade.',
    brandName: 'Atelier Café',
    primaryColor: '#2F2018',
    secondaryColor: '#F3EDE6',
    accentColor: '#B9733C',
    loginStyle: 'editorial',
    logoMark: 'monogram',
    isSystem: true,
  },
  {
    id: 'indigo-salvia',
    name: 'Índigo Tinta & Sálvia',
    tagline: 'Sofisticação serena sem neon — contraste nítido para equipes técnicas.',
    brandName: 'Nexo Studio',
    primaryColor: '#262A4A',
    secondaryColor: '#ECEEF4',
    accentColor: '#3E8C72',
    loginStyle: 'split',
    logoMark: 'geometric',
    isSystem: true,
  },
];

interface RGB {
  r: number;
  g: number;
  b: number;
}

interface HSL {
  h: number;
  s: number;
  l: number;
}

export function normalizeHex(hex: string, fallback = '#183729'): string {
  const cleaned = hex.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return `#${cleaned.toUpperCase()}`;
  }
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    const expanded = cleaned
      .split('')
      .map((c) => c + c)
      .join('');
    return `#${expanded.toUpperCase()}`;
  }
  return fallback;
}

function hexToRgb(hex: string): RGB {
  const safe = normalizeHex(hex).slice(1);
  return {
    r: parseInt(safe.slice(0, 2), 16),
    g: parseInt(safe.slice(2, 4), 16),
    b: parseInt(safe.slice(4, 6), 16),
  };
}

function rgbToHex({ r, g, b }: RGB): string {
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

function rgbToHsl({ r, g, b }: RGB): HSL {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;

  if (max === min) {
    return { h: 0, s: 0, l: l * 100 };
  }

  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;

  switch (max) {
    case rn:
      h = (gn - bn) / d + (gn < bn ? 6 : 0);
      break;
    case gn:
      h = (bn - rn) / d + 2;
      break;
    default:
      h = (rn - gn) / d + 4;
      break;
  }

  return { h: (h / 6) * 360, s: s * 100, l: l * 100 };
}

function hslToRgb({ h, s, l }: HSL): RGB {
  const hn = (((h % 360) + 360) % 360) / 360;
  const sn = Math.max(0, Math.min(100, s)) / 100;
  const ln = Math.max(0, Math.min(100, l)) / 100;

  if (sn === 0) {
    const val = ln * 255;
    return { r: val, g: val, b: val };
  }

  const hue2rgb = (p: number, q: number, t: number) => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };

  const q = ln < 0.5 ? ln * (1 + sn) : ln + sn - ln * sn;
  const p = 2 * ln - q;

  return {
    r: hue2rgb(p, q, hn + 1 / 3) * 255,
    g: hue2rgb(p, q, hn) * 255,
    b: hue2rgb(p, q, hn - 1 / 3) * 255,
  };
}

function hslToHex(hsl: HSL): string {
  return rgbToHex(hslToRgb(hsl));
}

function hexAlpha(hex: string, alpha: number): string {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function getRelativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  const linear = [r, g, b].map((channel) => {
    const c = channel / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

export function getContrastRatio(hexA: string, hexB: string): number {
  const lumA = getRelativeLuminance(hexA);
  const lumB = getRelativeLuminance(hexB);
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
}

export function pickAccessibleForeground(bgHex: string, darkInk = '#141715', lightInk = '#FAF9F6'): string {
  const darkContrast = getContrastRatio(bgHex, darkInk);
  const lightContrast = getContrastRatio(bgHex, lightInk);
  return lightContrast >= darkContrast ? lightInk : darkInk;
}

/**
 * Generates a complete, anti-AI, WCAG-verified Light or Dark token set
 * strictly from the 3 database colors: primary, secondary, accent.
 */
export function computeThemeTokens(
  rawPrimary: string,
  rawSecondary: string,
  rawAccent: string,
  mode: ThemeMode,
  glassOpacity = 0.74,
): ComputedThemeTokens {
  const primaryBase = normalizeHex(rawPrimary, '#183729');
  const secondaryBase = normalizeHex(rawSecondary, '#E5ECE8');
  const accentBase = normalizeHex(rawAccent, '#B89662');

  const pHsl = rgbToHsl(hexToRgb(primaryBase));
  const sHsl = rgbToHsl(hexToRgb(secondaryBase));
  const aHsl = rgbToHsl(hexToRgb(accentBase));

  if (mode === 'light') {
    const canvas = hslToHex({
      h: sHsl.s > 4 ? sHsl.h : pHsl.h,
      s: Math.min(18, Math.max(6, sHsl.s * 0.45)),
      l: 96.2,
    });
    const surface = '#FFFFFF';
    const surfaceSubtle = hslToHex({
      h: sHsl.s > 4 ? sHsl.h : pHsl.h,
      s: Math.min(16, Math.max(4, sHsl.s * 0.35)),
      l: 98.2,
    });
    const surfaceElevated = '#FFFFFF';
    const sidebarBg = hslToHex({
      h: sHsl.s > 4 ? sHsl.h : pHsl.h,
      s: Math.min(16, Math.max(5, sHsl.s * 0.4)),
      l: 97.4,
    });
    const border = hslToHex({
      h: pHsl.h,
      s: Math.min(14, Math.max(5, pHsl.s * 0.25)),
      l: 87.5,
    });
    const borderStrong = hslToHex({
      h: pHsl.h,
      s: Math.min(16, Math.max(6, pHsl.s * 0.3)),
      l: 79,
    });
    const text = hslToHex({
      h: pHsl.h,
      s: Math.min(20, pHsl.s * 0.35),
      l: 12.5,
    });
    const textMuted = hslToHex({
      h: pHsl.h,
      s: Math.min(12, pHsl.s * 0.25),
      l: 40,
    });

    const primary = primaryBase;
    const primaryFg = pickAccessibleForeground(primary, text, '#FFFFFF');
    const secondary = secondaryBase;
    const secondaryFg = pickAccessibleForeground(secondary, text, '#FFFFFF');
    const accent = accentBase;
    const accentFg = pickAccessibleForeground(accent, text, '#FFFFFF');

    const primarySoftText =
      pHsl.l > 42 ? hslToHex({ h: pHsl.h, s: Math.min(60, pHsl.s), l: 28 }) : primary;
    const accentSoftText =
      aHsl.l > 44 ? hslToHex({ h: aHsl.h, s: Math.min(62, aHsl.s), l: 30 }) : accent;

    const safeAlpha = Math.max(0.48, Math.min(0.92, glassOpacity));
    const surfaceGlass = `rgba(255, 255, 255, ${safeAlpha.toFixed(2)})`;
    const surfaceGlassStrong = `rgba(255, 255, 255, ${Math.min(0.95, safeAlpha + 0.12).toFixed(2)})`;
    const glassBorder = 'rgba(255, 255, 255, 0.65)';
    const ambientBackdrop = `radial-gradient(circle at 12% 14%, ${hexAlpha(primary, 0.11)} 0%, transparent 46%), radial-gradient(circle at 88% 18%, ${hexAlpha(accent, 0.14)} 0%, transparent 42%), radial-gradient(circle at 52% 94%, ${hexAlpha(secondary, 0.48)} 0%, transparent 55%), ${canvas}`;

    return {
      canvas,
      surface,
      surfaceSubtle,
      surfaceElevated,
      surfaceGlass,
      surfaceGlassStrong,
      glassBorder,
      ambientBackdrop,
      sidebarBg,
      border,
      borderStrong,
      text,
      textMuted,
      primary,
      primaryFg,
      primarySoft: hexAlpha(primary, 0.09),
      primarySoftText,
      secondary,
      secondaryFg,
      accent,
      accentFg,
      accentSoft: hexAlpha(accent, 0.14),
      accentSoftText,
      success: '#1F7A5A',
      successSoft: 'rgba(31, 122, 90, 0.11)',
      warning: '#B56E1A',
      warningSoft: 'rgba(181, 110, 26, 0.12)',
      danger: '#B83A3A',
      dangerSoft: 'rgba(184, 58, 58, 0.11)',
      contrast: {
        primaryButton: getContrastRatio(primary, primaryFg),
        accentBadge: getContrastRatio(accent, accentFg),
        bodyText: getContrastRatio(surface, text),
      },
    };
  }

  // Dark Mode — derived tonally from the brand's own primary hue (NEVER generic navy blue!)
  const baseHue = pHsl.s > 6 ? pHsl.h : aHsl.s > 6 ? aHsl.h : 150;
  const tintSat = pHsl.s > 6 ? Math.min(18, Math.max(8, pHsl.s * 0.35)) : 4;

  const canvas = hslToHex({ h: baseHue, s: tintSat, l: 7.5 });
  const surface = hslToHex({ h: baseHue, s: tintSat * 0.9, l: 11 });
  const surfaceSubtle = hslToHex({ h: baseHue, s: tintSat * 0.85, l: 13.2 });
  const surfaceElevated = hslToHex({ h: baseHue, s: tintSat * 0.85, l: 15.8 });
  const sidebarBg = hslToHex({ h: baseHue, s: tintSat * 0.95, l: 9.2 });
  const border = hslToHex({ h: baseHue, s: tintSat * 0.8, l: 20.5 });
  const borderStrong = hslToHex({ h: baseHue, s: tintSat * 0.85, l: 28 });
  const text = hslToHex({ h: baseHue, s: Math.min(12, tintSat * 0.6), l: 93 });
  const textMuted = hslToHex({ h: baseHue, s: Math.min(10, tintSat * 0.5), l: 64 });

  // Lift primary and accent gently for dark backgrounds without crossing into neon territory
  const darkPrimary = hslToHex({
    h: pHsl.h,
    s: pHsl.s < 8 ? 6 : Math.min(48, Math.max(24, pHsl.s * 0.82)),
    l: Math.max(58, Math.min(72, pHsl.l < 35 ? 64 : pHsl.l + 14)),
  });
  const darkSecondary = hslToHex({
    h: baseHue,
    s: Math.min(16, tintSat),
    l: 17.5,
  });
  const darkAccent = hslToHex({
    h: aHsl.h,
    s: Math.min(58, Math.max(30, aHsl.s * 0.92)),
    l: Math.max(60, Math.min(72, aHsl.l < 45 ? 64 : aHsl.l + 8)),
  });

  const primaryFg = pickAccessibleForeground(darkPrimary, '#0D120F', '#FFFFFF');
  const secondaryFg = pickAccessibleForeground(darkSecondary, '#0D120F', text);
  const accentFg = pickAccessibleForeground(darkAccent, '#0D120F', '#FFFFFF');

  const safeDarkAlpha = Math.max(0.5, Math.min(0.9, glassOpacity));
  const surfaceGlass = hexAlpha(surface, safeDarkAlpha);
  const surfaceGlassStrong = hexAlpha(surfaceElevated, Math.min(0.94, safeDarkAlpha + 0.1));
  const glassBorder = 'rgba(255, 255, 255, 0.09)';
  const ambientBackdrop = `radial-gradient(circle at 10% 12%, ${hexAlpha(darkPrimary, 0.16)} 0%, transparent 45%), radial-gradient(circle at 88% 18%, ${hexAlpha(darkAccent, 0.14)} 0%, transparent 42%), radial-gradient(circle at 50% 95%, ${hexAlpha(darkPrimary, 0.1)} 0%, transparent 50%), ${canvas}`;

  return {
    canvas,
    surface,
    surfaceSubtle,
    surfaceElevated,
    surfaceGlass,
    surfaceGlassStrong,
    glassBorder,
    ambientBackdrop,
    sidebarBg,
    border,
    borderStrong,
    text,
    textMuted,
    primary: darkPrimary,
    primaryFg,
    primarySoft: hexAlpha(darkPrimary, 0.14),
    primarySoftText: darkPrimary,
    secondary: darkSecondary,
    secondaryFg,
    accent: darkAccent,
    accentFg,
    accentSoft: hexAlpha(darkAccent, 0.16),
    accentSoftText: darkAccent,
    success: '#46B38B',
    successSoft: 'rgba(70, 179, 139, 0.15)',
    warning: '#E2A44D',
    warningSoft: 'rgba(226, 164, 77, 0.16)',
    danger: '#E06D6D',
    dangerSoft: 'rgba(224, 109, 109, 0.15)',
    contrast: {
      primaryButton: getContrastRatio(darkPrimary, primaryFg),
      accentBadge: getContrastRatio(darkAccent, accentFg),
      bodyText: getContrastRatio(surface, text),
    },
  };
}

export function loadCachedTheme(): ActiveThemeConfig | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(THEME_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ActiveThemeConfig>;
    if (!parsed.primaryColor || !parsed.secondaryColor || !parsed.accentColor) return null;
    return { ...DEFAULT_ACTIVE_THEME, ...parsed };
  } catch {
    return null;
  }
}

export function saveCachedTheme(theme: ActiveThemeConfig): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(THEME_CACHE_KEY, JSON.stringify(theme));
  } catch {
    // Ignore storage quota / private mode failures
  }
}

export function resolveThemeAssetUrl(url?: string | null): string | null {
  if (!url) return null;
  if (/^(https?:|data:|blob:)/i.test(url)) return url;
  const apiUrl = (import.meta.env.VITE_API_URL as string | undefined) || '';
  if (url.startsWith('/rails/')) {
    const base = apiUrl.replace(/\/api\/v1\/?$/, '').replace(/\/$/, '');
    return base ? `${base}${url}` : url;
  }
  return url;
}

export function applyThemeToDocument(theme: ActiveThemeConfig, mode: ThemeMode): ComputedThemeTokens {
  const effectiveOpacity = theme.surfaceStyle === 'solid' ? 1 : theme.glassOpacity ?? 0.58;
  const tokens = computeThemeTokens(
    theme.primaryColor,
    theme.secondaryColor,
    theme.accentColor,
    mode,
    effectiveOpacity,
  );

  if (typeof document === 'undefined') return tokens;

  const root = document.documentElement;
  const isTranslucent = theme.surfaceStyle !== 'solid';

  root.dataset.surfaceStyle = isTranslucent ? 'translucent' : 'solid';
  root.dataset.spotlightEnabled = theme.spotlightEnabled === false ? 'false' : 'true';

  root.style.setProperty('--background', tokens.canvas);
  root.style.setProperty('--foreground', tokens.text);
  root.style.setProperty('--card', isTranslucent ? tokens.surfaceGlass : tokens.surface);
  root.style.setProperty('--card-foreground', tokens.text);
  root.style.setProperty('--popover', tokens.surface);
  root.style.setProperty('--popover-foreground', tokens.text);
  root.style.setProperty('--primary', tokens.primary);
  root.style.setProperty('--primary-foreground', tokens.primaryFg);
  root.style.setProperty('--secondary', tokens.secondary);
  root.style.setProperty('--secondary-foreground', tokens.secondaryFg);
  root.style.setProperty('--muted', tokens.surfaceSubtle);
  root.style.setProperty('--muted-foreground', tokens.textMuted);
  root.style.setProperty('--accent', tokens.accentSoft);
  root.style.setProperty('--accent-foreground', tokens.accentSoftText);
  root.style.setProperty('--brand-accent', tokens.accent);
  root.style.setProperty('--brand-accent-foreground', tokens.accentFg);
  root.style.setProperty('--border', tokens.border);
  root.style.setProperty('--input', tokens.borderStrong);
  root.style.setProperty('--ring', tokens.primary);
  root.style.setProperty('--radius', '0.75rem');

  // Sidebar tokens
  root.style.setProperty('--sidebar', isTranslucent ? tokens.surfaceGlass : tokens.sidebarBg);
  root.style.setProperty('--sidebar-foreground', tokens.text);
  root.style.setProperty('--sidebar-primary', tokens.primary);
  root.style.setProperty('--sidebar-primary-foreground', tokens.primaryFg);
  root.style.setProperty('--sidebar-accent', tokens.primarySoft);
  root.style.setProperty('--sidebar-accent-foreground', tokens.primarySoftText);
  root.style.setProperty('--sidebar-border', isTranslucent ? tokens.glassBorder : tokens.border);
  root.style.setProperty('--sidebar-ring', tokens.primary);

  // V3 Architectural Airy Glass tokens
  root.style.setProperty('--surface-glass', tokens.surfaceGlass);
  root.style.setProperty('--surface-glass-strong', tokens.surfaceGlassStrong);
  root.style.setProperty('--glass-border', tokens.glassBorder);
  root.style.setProperty('--ambient-backdrop', tokens.ambientBackdrop);
  root.style.setProperty('--primary-soft', tokens.primarySoft);
  root.style.setProperty('--primary-soft-text', tokens.primarySoftText);
  root.style.setProperty('--accent-soft', tokens.accentSoft);
  root.style.setProperty('--accent-soft-text', tokens.accentSoftText);
  root.style.setProperty('--success', tokens.success);
  root.style.setProperty('--warning', tokens.warning);
  root.style.setProperty('--destructive', tokens.danger);

  // Dynamic white-label document title & favicon
  if (theme.brandName && !window.location.pathname.startsWith('/design-lab')) {
    document.title = theme.brandName;
  }

  const resolvedFavicon = resolveThemeAssetUrl(theme.faviconUrl);
  if (resolvedFavicon) {
    let link = document.querySelector<HTMLLinkElement>("link[rel~='icon']");
    if (!link) {
      link = document.createElement('link');
      link.rel = 'icon';
      document.head.appendChild(link);
    }
    if (link.href !== resolvedFavicon) {
      link.href = resolvedFavicon;
    }
  }

  return tokens;
}
