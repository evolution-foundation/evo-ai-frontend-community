import api from '../core/api';
import { extractData } from '../../utils/apiHelpers';
import type { ActiveThemeConfig } from '@/lib/themeEngine';

export interface UiThemePayload {
  name?: string;
  tagline?: string;
  brandName?: string;
  primaryColor?: string;
  secondaryColor?: string;
  accentColor?: string;
  glassOpacity?: number;
  surfaceStyle?: 'translucent' | 'solid';
  loginStyle?: 'editorial' | 'split' | 'minimal';
  logoMark?: 'kaiabi' | 'monogram' | 'geometric';
  spotlightEnabled?: boolean;
  activate?: boolean;
  logoLight?: File | null;
  logoDark?: File | null;
  favicon?: File | null;
  loginCover?: File | null;
  removeLogoLight?: boolean;
  removeLogoDark?: boolean;
  removeFavicon?: boolean;
  removeLoginCover?: boolean;
}

function buildThemeFormData(payload: UiThemePayload): FormData {
  const form = new FormData();
  if (payload.name !== undefined) form.append('name', payload.name);
  if (payload.tagline !== undefined) form.append('tagline', payload.tagline);
  if (payload.brandName !== undefined) form.append('brand_name', payload.brandName);
  if (payload.primaryColor !== undefined) form.append('primary_color', payload.primaryColor);
  if (payload.secondaryColor !== undefined) form.append('secondary_color', payload.secondaryColor);
  if (payload.accentColor !== undefined) form.append('accent_color', payload.accentColor);
  if (payload.glassOpacity !== undefined) form.append('glass_opacity', String(payload.glassOpacity));
  if (payload.surfaceStyle !== undefined) form.append('surface_style', payload.surfaceStyle);
  if (payload.loginStyle !== undefined) form.append('login_style', payload.loginStyle);
  if (payload.logoMark !== undefined) form.append('logo_mark', payload.logoMark);
  if (payload.spotlightEnabled !== undefined) {
    form.append('spotlight_enabled', String(payload.spotlightEnabled));
  }
  if (payload.activate !== undefined) form.append('activate', String(payload.activate));

  if (payload.logoLight) form.append('logo_light', payload.logoLight);
  if (payload.logoDark) form.append('logo_dark', payload.logoDark);
  if (payload.favicon) form.append('favicon', payload.favicon);
  if (payload.loginCover) form.append('login_cover', payload.loginCover);

  if (payload.removeLogoLight) form.append('remove_logo_light', 'true');
  if (payload.removeLogoDark) form.append('remove_logo_dark', 'true');
  if (payload.removeFavicon) form.append('remove_favicon', 'true');
  if (payload.removeLoginCover) form.append('remove_login_cover', 'true');

  return form;
}

class UiThemesService {
  async list(): Promise<{ themes: ActiveThemeConfig[]; activeTheme: ActiveThemeConfig | null }> {
    const response = await api.get('/admin/ui_themes');
    return extractData<{ themes: ActiveThemeConfig[]; activeTheme: ActiveThemeConfig | null }>(response);
  }

  async create(payload: UiThemePayload): Promise<ActiveThemeConfig> {
    const form = buildThemeFormData(payload);
    const response = await api.post('/admin/ui_themes', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    const data = extractData<{ theme: ActiveThemeConfig }>(response);
    return data.theme;
  }

  async update(id: string, payload: UiThemePayload): Promise<ActiveThemeConfig> {
    const form = buildThemeFormData(payload);
    const response = await api.patch(`/admin/ui_themes/${id}`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    const data = extractData<{ theme: ActiveThemeConfig }>(response);
    return data.theme;
  }

  async activate(id: string): Promise<ActiveThemeConfig> {
    const response = await api.post(`/admin/ui_themes/${id}/activate`);
    const data = extractData<{ theme: ActiveThemeConfig }>(response);
    return data.theme;
  }

  async remove(id: string): Promise<void> {
    await api.delete(`/admin/ui_themes/${id}`);
  }
}

export const uiThemesService = new UiThemesService();
