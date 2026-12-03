import React, { useEffect, useMemo, useState } from 'react';
import { Check, Palette, Plus, Trash2, Upload, X } from 'lucide-react';
import { toast } from 'sonner';
import { useDarkMode } from '@/hooks/useDarkMode';
import { refreshGlobalConfig } from '@/contexts/GlobalConfigContext';
import {
  applyThemeToDocument,
  computeThemeTokens,
  DEFAULT_ACTIVE_THEME,
  resolveThemeAssetUrl,
  saveCachedTheme,
  type ActiveThemeConfig,
  type LoginVisualStyle,
} from '@/lib/themeEngine';
import { uiThemesService } from '@/services/admin/uiThemesService';
import {
  SlidingTabs,
  SpotlightGlassCard,
  SpringToggle,
  SuccessCheckIcon,
} from '@/components/motion/MotionPrimitives';

type SaveButtonState = 'idle' | 'saving' | 'saved';

const QUICK_PRIMARY_SWATCHES = [
  '#183729',
  '#242220',
  '#1E2D36',
  '#17334F',
  '#3D202C',
  '#3A4326',
  '#11414D',
  '#18181B',
  '#2F2018',
  '#262A4A',
];

const QUICK_ACCENT_SWATCHES = [
  '#B89662',
  '#C45D3E',
  '#1F7A5A',
  '#C67B2E',
  '#B6894A',
  '#C28B37',
  '#D0634D',
  '#3E8C72',
  '#B9733C',
  '#6E6E77',
];

export default function AppearanceConfig() {
  const { theme: colorMode } = useDarkMode();

  const [loading, setLoading] = useState(true);
  const [themes, setThemes] = useState<ActiveThemeConfig[]>([]);
  const [selectedId, setSelectedId] = useState<string>('');
  const [draft, setDraft] = useState<ActiveThemeConfig>(DEFAULT_ACTIVE_THEME);
  const [primaryHexText, setPrimaryHexText] = useState(DEFAULT_ACTIVE_THEME.primaryColor);
  const [hexErrorShake, setHexErrorShake] = useState(false);

  const [newPresetName, setNewPresetName] = useState('');
  const [saveState, setSaveState] = useState<SaveButtonState>('idle');

  // Pending file uploads
  const [logoLightFile, setLogoLightFile] = useState<File | null>(null);
  const [logoDarkFile, setLogoDarkFile] = useState<File | null>(null);
  const [faviconFile, setFaviconFile] = useState<File | null>(null);
  const [loginCoverFile, setLoginCoverFile] = useState<File | null>(null);

  const [logoLightPreview, setLogoLightPreview] = useState<string | null>(null);
  const [logoDarkPreview, setLogoDarkPreview] = useState<string | null>(null);
  const [faviconPreview, setFaviconPreview] = useState<string | null>(null);
  const [loginCoverPreview, setLoginCoverPreview] = useState<string | null>(null);

  const loadThemes = async () => {
    setLoading(true);
    try {
      const { themes: list, activeTheme } = await uiThemesService.list();
      setThemes(list);
      const current = activeTheme || list[0] || DEFAULT_ACTIVE_THEME;
      selectThemeForEditing(current);
    } catch (err) {
      console.error('Failed to load ui_themes:', err);
      toast.error('Não foi possível carregar os temas salvos');
    } finally {
      setLoading(false);
    }
  };

  const selectThemeForEditing = (item: ActiveThemeConfig) => {
    setSelectedId(item.id);
    setDraft(item);
    setPrimaryHexText(item.primaryColor);
    setLogoLightFile(null);
    setLogoDarkFile(null);
    setFaviconFile(null);
    setLoginCoverFile(null);
    setLogoLightPreview(resolveThemeAssetUrl(item.logoLightUrl));
    setLogoDarkPreview(resolveThemeAssetUrl(item.logoDarkUrl));
    setFaviconPreview(resolveThemeAssetUrl(item.faviconUrl));
    setLoginCoverPreview(resolveThemeAssetUrl(item.loginCoverUrl));
  };

  useEffect(() => {
    loadThemes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Live preview directly on the real CRM DOM as the admin tweaks colors/glass!
  const computedTokens = useMemo(
    () =>
      computeThemeTokens(
        draft.primaryColor,
        draft.secondaryColor,
        draft.accentColor,
        colorMode,
        draft.surfaceStyle === 'solid' ? 1 : draft.glassOpacity,
      ),
    [draft, colorMode],
  );

  useEffect(() => {
    if (!loading) {
      applyThemeToDocument(draft, colorMode);
    }
  }, [draft, colorMode, loading]);

  const handleHexCommit = () => {
    const clean = primaryHexText.trim().toUpperCase();
    const candidate = clean.startsWith('#') ? clean : `#${clean}`;
    if (!/^#[0-9A-F]{6}$/.test(candidate)) {
      setHexErrorShake(false);
      requestAnimationFrame(() => setHexErrorShake(true));
      window.setTimeout(() => {
        setHexErrorShake(false);
        setPrimaryHexText(draft.primaryColor);
      }, 1500);
      return;
    }
    setDraft((prev) => ({ ...prev, primaryColor: candidate }));
    setPrimaryHexText(candidate);
  };

  const handleFilePick = (
    e: React.ChangeEvent<HTMLInputElement>,
    setFile: (f: File | null) => void,
    setPreview: (u: string | null) => void,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSaveAndActivate = async () => {
    if (saveState === 'saving') return;
    setSaveState('saving');
    try {
      const payload = {
        name: newPresetName.trim() || draft.name,
        tagline: draft.tagline || 'Tema personalizado White-Label',
        brandName: draft.brandName,
        primaryColor: draft.primaryColor,
        secondaryColor: draft.secondaryColor,
        accentColor: draft.accentColor,
        glassOpacity: draft.glassOpacity,
        surfaceStyle: draft.surfaceStyle,
        loginStyle: draft.loginStyle,
        logoMark: draft.logoMark,
        spotlightEnabled: draft.spotlightEnabled,
        activate: true,
        logoLight: logoLightFile,
        logoDark: logoDarkFile,
        favicon: faviconFile,
        loginCover: loginCoverFile,
      };

      const saved = newPresetName.trim()
        ? await uiThemesService.create(payload)
        : await uiThemesService.update(selectedId, payload);

      saveCachedTheme(saved);
      applyThemeToDocument(saved, colorMode);
      await refreshGlobalConfig();
      setNewPresetName('');
      await loadThemes();
      setSaveState('saved');
      toast.success(`Tema "${saved.name}" salvo e ativado!`);
      window.setTimeout(() => setSaveState('idle'), 2400);
    } catch (err) {
      console.error('Failed to save ui_theme:', err);
      toast.error('Erro ao salvar tema. Verifique os campos e tente novamente.');
      setSaveState('idle');
    }
  };

  const handleActivatePreset = async (theme: ActiveThemeConfig) => {
    selectThemeForEditing(theme);
    try {
      const activated = await uiThemesService.activate(theme.id);
      saveCachedTheme(activated);
      applyThemeToDocument(activated, colorMode);
      await refreshGlobalConfig();
      setThemes((prev) =>
        prev.map((item) => ({ ...item, isActive: item.id === activated.id })),
      );
      toast.success(`Preset "${activated.name}" ativado para toda a instalação`);
    } catch (err) {
      console.error('Failed to activate theme:', err);
      toast.error('Não foi possível ativar o preset');
    }
  };

  const handleDeleteTheme = async (theme: ActiveThemeConfig) => {
    try {
      await uiThemesService.remove(theme.id);
      setThemes((prev) => prev.filter((item) => item.id !== theme.id));
      toast.success(`Tema "${theme.name}" excluído`);
    } catch {
      toast.error('Não é possível excluir presets do sistema ou o tema ativo');
    }
  };

  if (loading) {
    return (
      <div className="p-6 text-sm text-muted-foreground">
        Carregando configurações de aparência…
      </div>
    );
  }

  return (
    <div className="max-w-5xl space-y-6 t-page-in pb-10">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-border">
        <div>
          <div className="flex items-center gap-2">
            <Palette className="h-5 w-5 text-primary" />
            <h1 className="text-xl font-semibold tracking-tight">Aparência & White-Label</h1>
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            Personalize cores, transparência (Vidro Arquitetônico Aérea), marca, logos, favicon e tela de login. Tudo é salvo na tabela <code className="font-mono text-xs">ui_themes</code>.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSaveAndActivate}
          disabled={saveState === 'saving'}
          className="inline-flex items-center justify-center min-w-[172px] px-4 py-2.5 rounded-xl text-xs font-semibold cursor-pointer evo-btn-tactile"
          style={{
            backgroundColor: saveState === 'saved' ? computedTokens.success : computedTokens.primary,
            color: saveState === 'saved' ? '#FFFFFF' : computedTokens.primaryFg,
          }}
        >
          {saveState === 'idle' && (
            <span key="idle" className="t-text-swap">
              <Check className="h-4 w-4" />
              {newPresetName.trim() ? 'Criar e ativar preset' : 'Salvar e ativar tema'}
            </span>
          )}
          {saveState === 'saving' && (
            <span key="saving" className="t-text-swap">
              Salvando…
            </span>
          )}
          {saveState === 'saved' && (
            <span key="saved" className="t-text-swap">
              <SuccessCheckIcon size={15} color="#FFFFFF" />
              Salvo em ui_themes
            </span>
          )}
        </button>
      </div>

      {/* Presets Grid */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold">Presets salvos ({themes.length})</h2>
          <span className="text-xs text-muted-foreground">
            Clique em um preset para pré-visualizar e ativar imediatamente
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {themes.map((preset) => {
            const isSelected = preset.id === selectedId;
            return (
              <SpotlightGlassCard
                key={preset.id}
                mode={colorMode}
                enabled={draft.spotlightEnabled}
                spotlightColor={preset.accentColor}
                borderColor={isSelected ? 'var(--primary)' : 'var(--glass-border)'}
                interactiveLift
                radius={14}
                onClick={() => handleActivatePreset(preset)}
                className="p-3 cursor-pointer space-y-2"
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-semibold truncate">{preset.name}</span>
                  {preset.isActive && (
                    <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-primary text-primary-foreground">
                      Ativo
                    </span>
                  )}
                  {!preset.isSystem && !preset.isActive && (
                    <button
                      type="button"
                      title="Excluir preset"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteTheme(preset);
                      }}
                      className="p-1 rounded hover:bg-destructive/15 text-muted-foreground hover:text-destructive cursor-pointer"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  <span
                    className="h-4 flex-1 rounded-md border border-black/10"
                    style={{ backgroundColor: preset.primaryColor }}
                  />
                  <span
                    className="h-4 flex-1 rounded-md border border-black/10"
                    style={{ backgroundColor: preset.secondaryColor }}
                  />
                  <span
                    className="h-4 flex-1 rounded-md border border-black/10"
                    style={{ backgroundColor: preset.accentColor }}
                  />
                </div>
              </SpotlightGlassCard>
            );
          })}
        </div>
      </div>

      {/* Main Editor + Live Previews */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 space-y-4">
          {/* 3 Core Colors */}
          <SpotlightGlassCard
            mode={colorMode}
            enabled={draft.spotlightEnabled}
            radius={16}
            className="p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">Paleta da Marca (3 cores)</h3>
              <span
                className="text-xs font-medium px-2.5 py-0.5 rounded-full tabular-nums-ui"
                style={{
                  backgroundColor:
                    computedTokens.contrast.primaryButton >= 4.5
                      ? computedTokens.successSoft
                      : computedTokens.warningSoft,
                  color:
                    computedTokens.contrast.primaryButton >= 4.5
                      ? computedTokens.success
                      : computedTokens.warning,
                }}
              >
                Contraste {computedTokens.contrast.primaryButton}:1 ·{' '}
                {computedTokens.contrast.primaryButton >= 7
                  ? 'AAA ✓'
                  : computedTokens.contrast.primaryButton >= 4.5
                    ? 'AA ✓'
                    : 'Ajustar'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Primary Color with Error Shake */}
              <div
                className={`p-3 rounded-xl border bg-background/70 space-y-2 ${
                  hexErrorShake ? 't-shake border-destructive' : 'border-border'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold">Cor Primária</span>
                  <input
                    type="color"
                    value={draft.primaryColor}
                    onChange={(e) => {
                      const val = e.target.value.toUpperCase();
                      setDraft((prev) => ({ ...prev, primaryColor: val }));
                      setPrimaryHexText(val);
                    }}
                    className="h-6 w-7 cursor-pointer border-0 bg-transparent"
                  />
                </div>
                <input
                  type="text"
                  value={primaryHexText}
                  onChange={(e) => setPrimaryHexText(e.target.value)}
                  onBlur={handleHexCommit}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleHexCommit();
                  }}
                  className="w-full text-xs font-mono px-2 py-1 rounded-md border border-border bg-card outline-none"
                />
                {hexErrorShake && (
                  <p className="text-[10px] text-destructive font-medium">
                    Formato inválido (use #RRGGBB)
                  </p>
                )}
              </div>

              <label className="p-3 rounded-xl border border-border bg-background/70 flex flex-col justify-between gap-2 cursor-pointer">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold">Cor Secundária</span>
                  <input
                    type="color"
                    value={draft.secondaryColor}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        secondaryColor: e.target.value.toUpperCase(),
                      }))
                    }
                    className="h-6 w-7 cursor-pointer border-0 bg-transparent"
                  />
                </div>
                <span className="text-xs font-mono text-muted-foreground tabular-nums-ui">
                  {draft.secondaryColor}
                </span>
              </label>

              <label className="p-3 rounded-xl border border-border bg-background/70 flex flex-col justify-between gap-2 cursor-pointer">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold">Cor de Destaque</span>
                  <input
                    type="color"
                    value={draft.accentColor}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        accentColor: e.target.value.toUpperCase(),
                      }))
                    }
                    className="h-6 w-7 cursor-pointer border-0 bg-transparent"
                  />
                </div>
                <span className="text-xs font-mono text-muted-foreground tabular-nums-ui">
                  {draft.accentColor}
                </span>
              </label>
            </div>

            {/* Quick Harmonizer Chips */}
            <div className="pt-3 border-t border-border space-y-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] text-muted-foreground w-24">Primária rápida:</span>
                {QUICK_PRIMARY_SWATCHES.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    title={hex}
                    onClick={() => {
                      setDraft((prev) => ({ ...prev, primaryColor: hex }));
                      setPrimaryHexText(hex);
                    }}
                    className="h-5 w-5 rounded-md cursor-pointer evo-btn-tactile border border-black/10"
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] text-muted-foreground w-24">Destaque rápido:</span>
                {QUICK_ACCENT_SWATCHES.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    title={hex}
                    onClick={() => setDraft((prev) => ({ ...prev, accentColor: hex }))}
                    className="h-5 w-5 rounded-md cursor-pointer evo-btn-tactile border border-black/10"
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
            </div>
          </SpotlightGlassCard>

          {/* Surface Glass & Spotlight Controls */}
          <SpotlightGlassCard
            mode={colorMode}
            enabled={draft.spotlightEnabled}
            radius={16}
            className="p-5 space-y-4"
          >
            <h3 className="text-sm font-semibold">Superfície & Transparência (Vidro Arquitetônico)</h3>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs font-medium">Nível de transparência dos painéis</div>
                <div className="text-[11px] text-muted-foreground">
                  Padrão aprovado: Aérea (58%) sobre atmosfera sutil da marca.
                </div>
              </div>
              <SlidingTabs
                items={[
                  { id: '0.58', label: 'Aérea 58%' },
                  { id: '0.72', label: 'Equilibrada 72%' },
                  { id: '0.86', label: 'Sutil 86%' },
                ]}
                value={
                  draft.glassOpacity <= 0.64
                    ? '0.58'
                    : draft.glassOpacity <= 0.79
                      ? '0.72'
                      : '0.86'
                }
                onChange={(val) =>
                  setDraft((prev) => ({
                    ...prev,
                    surfaceStyle: 'translucent',
                    glassOpacity: Number(val),
                  }))
                }
              />
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-border">
              <div>
                <div className="text-xs font-medium">Brilho especular nos cards (Spotlight)</div>
                <div className="text-[11px] text-muted-foreground">
                  Destaca suavemente a borda de 1px conforme o cursor se aproxima.
                </div>
              </div>
              <SpringToggle
                checked={draft.spotlightEnabled}
                onChange={(next) => setDraft((prev) => ({ ...prev, spotlightEnabled: next }))}
                ariaLabel="Ativar brilho especular"
              />
            </div>
          </SpotlightGlassCard>

          {/* Identity & Assets */}
          <SpotlightGlassCard
            mode={colorMode}
            enabled={draft.spotlightEnabled}
            radius={16}
            className="p-5 space-y-4"
          >
            <h3 className="text-sm font-semibold">Identidade White-Label & Uploads</h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-muted-foreground mb-1">
                  Nome da Marca (aba e rodapé)
                </label>
                <input
                  type="text"
                  value={draft.brandName}
                  onChange={(e) => setDraft((prev) => ({ ...prev, brandName: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-border bg-card text-sm outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-xs text-muted-foreground mb-1">
                  Salvar como novo preset (opcional)
                </label>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={newPresetName}
                    onChange={(e) => setNewPresetName(e.target.value)}
                    placeholder="Ex.: Cliente Clínica Vida"
                    className="flex-1 px-3 py-2 rounded-xl border border-border bg-card text-sm outline-none focus:border-primary"
                  />
                  <button
                    type="button"
                    onClick={handleSaveAndActivate}
                    title="Criar novo preset"
                    className="px-3 rounded-xl border border-border bg-card hover:bg-primary/10 cursor-pointer evo-btn-tactile"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {(
                [
                  {
                    label: 'Logo Claro',
                    preview: logoLightPreview,
                    setFile: setLogoLightFile,
                    setPreview: setLogoLightPreview,
                  },
                  {
                    label: 'Logo Escuro',
                    preview: logoDarkPreview,
                    setFile: setLogoDarkFile,
                    setPreview: setLogoDarkPreview,
                  },
                  {
                    label: 'Favicon',
                    preview: faviconPreview,
                    setFile: setFaviconFile,
                    setPreview: setFaviconPreview,
                  },
                  {
                    label: 'Capa Login',
                    preview: loginCoverPreview,
                    setFile: setLoginCoverFile,
                    setPreview: setLoginCoverPreview,
                  },
                ] as const
              ).map((slot) => (
                <label
                  key={slot.label}
                  className="p-3 rounded-xl border border-dashed border-border hover:border-primary bg-card/60 flex flex-col items-center justify-center gap-1.5 cursor-pointer evo-btn-tactile"
                >
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleFilePick(e, slot.setFile, slot.setPreview)}
                  />
                  {slot.preview ? (
                    <img src={slot.preview} alt={slot.label} className="h-8 w-full object-contain" />
                  ) : (
                    <Upload className="h-4 w-4 text-muted-foreground" />
                  )}
                  <span className="text-xs font-medium">{slot.label}</span>
                  <span className="text-[10px] text-muted-foreground">
                    {slot.preview ? 'Trocar' : 'PNG / SVG'}
                  </span>
                </label>
              ))}
            </div>
          </SpotlightGlassCard>
        </div>

        {/* Right: Live Browser Tab & Login Preview */}
        <div className="lg:col-span-5 space-y-4">
          <SpotlightGlassCard
            mode={colorMode}
            enabled={draft.spotlightEnabled}
            radius={16}
            className="p-4 space-y-2.5"
          >
            <div className="text-xs font-semibold text-muted-foreground">
              Prévia da Aba do Navegador
            </div>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-t-lg border border-border bg-card text-xs">
              {faviconPreview ? (
                <img src={faviconPreview} alt="Favicon" className="h-3.5 w-3.5 object-contain" />
              ) : (
                <span
                  className="h-3 w-3 rounded-full"
                  style={{ backgroundColor: computedTokens.primary }}
                />
              )}
              <span className="font-medium truncate max-w-[160px]">{draft.brandName}</span>
              <X className="h-3 w-3 opacity-50" />
            </div>
          </SpotlightGlassCard>

          <SpotlightGlassCard
            mode={colorMode}
            enabled={draft.spotlightEnabled}
            radius={16}
            className="p-4 space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-muted-foreground">
                Estilo da Tela de Login
              </span>
              <SlidingTabs
                items={[
                  { id: 'editorial' as LoginVisualStyle, label: 'Editorial' },
                  { id: 'split' as LoginVisualStyle, label: 'Split' },
                  { id: 'minimal' as LoginVisualStyle, label: 'Minimal' },
                ]}
                value={draft.loginStyle}
                onChange={(st) => setDraft((prev) => ({ ...prev, loginStyle: st }))}
              />
            </div>

            <div
              className="h-52 rounded-xl border border-border overflow-hidden flex"
              style={{ backgroundColor: computedTokens.canvas }}
            >
              {draft.loginStyle !== 'minimal' && (
                <div
                  className="w-2/5 p-4 flex flex-col justify-between relative"
                  style={{
                    backgroundColor: computedTokens.primary,
                    color: computedTokens.primaryFg,
                    backgroundImage: loginCoverPreview ? `url(${loginCoverPreview})` : undefined,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                  }}
                >
                  {loginCoverPreview && <div className="absolute inset-0 bg-black/45" />}
                  <div className="relative z-10 text-[10px] font-semibold uppercase tracking-widest opacity-80">
                    {draft.brandName}
                  </div>
                  <div className="relative z-10">
                    <div className="text-xs font-medium leading-snug">
                      Atendimento fluido, claro e com a sua marca.
                    </div>
                    <div
                      className="h-1 w-8 rounded-full mt-2"
                      style={{ backgroundColor: computedTokens.accent }}
                    />
                  </div>
                </div>
              )}

              <div
                className="flex-1 p-5 flex flex-col justify-center gap-2"
                style={{ backgroundColor: computedTokens.surface }}
              >
                <div className="text-xs font-semibold">Entrar em {draft.brandName}</div>
                <div className="h-6 rounded-md border border-border px-2 flex items-center text-[10px] text-muted-foreground">
                  usuario@empresa.com.br
                </div>
                <div className="h-6 rounded-md border border-border px-2 flex items-center text-[10px] text-muted-foreground">
                  ••••••••••
                </div>
                <div
                  className="h-7 rounded-md flex items-center justify-center text-[11px] font-semibold mt-1"
                  style={{
                    backgroundColor: computedTokens.primary,
                    color: computedTokens.primaryFg,
                  }}
                >
                  Acessar workspace
                </div>
              </div>
            </div>
          </SpotlightGlassCard>
        </div>
      </div>
    </div>
  );
}
