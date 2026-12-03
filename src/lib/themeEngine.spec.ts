import { describe, expect, it } from 'vitest';
import {
  computeThemeTokens,
  DEFAULT_ACTIVE_THEME,
  getContrastRatio,
  normalizeHex,
} from './themeEngine';

describe('themeEngine', () => {
  it('normalizes 3-char and 6-char hex values and falls back safely on invalid input', () => {
    expect(normalizeHex('183729')).toBe('#183729');
    expect(normalizeHex('#abc')).toBe('#AABBCC');
    expect(normalizeHex('#ZZZZ', '#183729')).toBe('#183729');
  });

  it('derives WCAG AA+ contrast in light mode and brand-tinted dark surfaces without navy fallback', () => {
    const light = computeThemeTokens('#183729', '#E5ECE8', '#B89662', 'light', 0.58);
    const dark = computeThemeTokens('#183729', '#E5ECE8', '#B89662', 'dark', 0.58);

    expect(light.contrast.primaryButton).toBeGreaterThanOrEqual(4.5);
    expect(light.contrast.bodyText).toBeGreaterThanOrEqual(7);
    expect(light.surfaceGlass).toBe('rgba(255, 255, 255, 0.58)');

    expect(dark.contrast.primaryButton).toBeGreaterThanOrEqual(4.5);
    expect(dark.contrast.bodyText).toBeGreaterThanOrEqual(7);
    expect(dark.canvas).not.toBe('#0F1722');
    expect(getContrastRatio(dark.surface, dark.text)).toBeGreaterThanOrEqual(7);
  });

  it('ships Kaiabí Orgânico with Vidro Arquitetônico Aérea (0.58) as default active theme', () => {
    expect(DEFAULT_ACTIVE_THEME.slug).toBe('kaiabi-organico');
    expect(DEFAULT_ACTIVE_THEME.glassOpacity).toBe(0.58);
    expect(DEFAULT_ACTIVE_THEME.surfaceStyle).toBe('translucent');
  });
});
