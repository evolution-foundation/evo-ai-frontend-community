import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  Bot,
  Building2,
  Check,
  ChevronDown,
  ChevronRight,
  Clock,
  Command,
  GitBranch,
  Kanban,
  LayoutDashboard,
  Lock,
  Mail,
  Megaphone,
  MessageSquare,
  Monitor,
  Moon,
  Palette,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
  Phone,
  Plug,
  Plus,
  Search,
  Send,
  Settings,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Sun,
  Tag,
  Upload,
  Users,
  X,
} from 'lucide-react';
import {
  computeThemeTokens,
  DEFAULT_THEME_PRESETS,
  type LayoutDirection,
  type LoginVisualStyle,
  type LogoMarkVariant,
  type ThemeMode,
  type UiThemePreset,
} from '@/lib/themeEngine';
import {
  INITIAL_AGENTS,
  INITIAL_CHANNELS,
  INITIAL_CONVERSATIONS,
  INITIAL_DEALS,
  INITIAL_JOURNEYS,
  PIPELINE_STAGES,
  type MockAgent,
  type MockConversation,
  type MockDeal,
  type MockJourney,
} from './mockData';
import './design-lab.css';

type ActiveModule =
  | 'dashboard'
  | 'conversations'
  | 'pipelines'
  | 'contacts'
  | 'agents'
  | 'journeys'
  | 'campaigns'
  | 'channels'
  | 'appearance'
  | 'team'
  | 'labels';

type ConversationFilter = 'all' | 'unread' | 'sla';

const DIRECTION_META: Record<
  LayoutDirection,
  { number: string; label: string; summary: string }
> = {
  atelier: {
    number: '01',
    label: 'Ateliê Editorial',
    summary: 'Sidebar serena sem topo pesado, papel quente e divisórias 1px.',
  },
  studio: {
    number: '02',
    label: 'Estúdio Preciso',
    summary: 'Trilho compacto 64px + folha enquadrada e barra rápida ⌘K.',
  },
  modular: {
    number: '03',
    label: 'Modular Fluido',
    summary: 'Painéis soltos com respiro real de 12px e cabeçalhos contextuais.',
  },
  translucent: {
    number: '04',
    label: 'Vidro Arquitetônico',
    summary: 'Painéis translúcidos foscos sobre atmosfera sutil da marca, bordas nítidas e zero neon.',
  },
};

const QUICK_PRIMARY_CHIPS = [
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

const QUICK_ACCENT_CHIPS = [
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

const WEEKLY_VOLUME = [
  { day: 'Seg', count: 48 },
  { day: 'Ter', count: 64 },
  { day: 'Qua', count: 59 },
  { day: 'Qui', count: 82 },
  { day: 'Sex', count: 74 },
  { day: 'Sáb', count: 31 },
  { day: 'Hoje', count: 54 },
];

function formatBRL(value: number): string {
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  });
}

function BrandMark({
  variant,
  color,
  accent,
  customUrl,
  size = 24,
}: {
  variant: LogoMarkVariant;
  color: string;
  accent: string;
  customUrl?: string | null;
  size?: number;
}) {
  if (customUrl) {
    return (
      <img
        src={customUrl}
        alt="Logo da marca"
        style={{ height: size, maxWidth: size * 4.5, objectFit: 'contain' }}
      />
    );
  }

  if (variant === 'kaiabi') {
    return (
      <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true">
        <path d="M14 4C15.8 7.5 15.8 11.5 14 15C12.2 11.5 12.2 7.5 14 4Z" fill={accent} />
        <path d="M6.5 9.5C10 10.5 12.2 13 13.2 16C9.8 15.2 7.4 12.8 6.5 9.5Z" fill={accent} opacity="0.88" />
        <path d="M21.5 9.5C18 10.5 15.8 13 14.8 16C18.2 15.2 20.6 12.8 21.5 9.5Z" fill={accent} opacity="0.88" />
        <path d="M4.5 18.2C8.2 17.5 11.4 18.4 13.2 20.6C9.6 21.8 6.4 20.8 4.5 18.2Z" fill={color} />
        <path d="M23.5 18.2C19.8 17.5 16.6 18.4 14.8 20.6C18.4 21.8 21.6 20.8 23.5 18.2Z" fill={color} />
        <rect x="13.2" y="16.5" width="1.6" height="7" rx="0.8" fill={color} />
      </svg>
    );
  }

  if (variant === 'geometric') {
    return (
      <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true">
        <rect x="3" y="3" width="22" height="22" rx="6" fill={color} />
        <path d="M9 19L14 9L19 19H16.2L14 14.2L11.8 19H9Z" fill={accent} />
      </svg>
    );
  }

  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <circle cx="14" cy="14" r="11" stroke={color} strokeWidth="2" />
      <circle cx="14" cy="14" r="4.5" fill={accent} />
    </svg>
  );
}

export default function DesignLabPage() {
  // Interactive lab controls (defaults to the new 04 · Vidro Arquitetônico!)
  const [direction, setDirection] = useState<LayoutDirection>('translucent');
  const [glassOpacity, setGlassOpacity] = useState<number>(0.72);
  const [mode, setMode] = useState<ThemeMode>('light');
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [activeModule, setActiveModule] = useState<ActiveModule>('conversations');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [settingsExpanded, setSettingsExpanded] = useState(true);
  const [contextOpen, setContextOpen] = useState(true);
  const [commandOpen, setCommandOpen] = useState(false);
  const [commandQuery, setCommandQuery] = useState('');

  // White-label theme state (simulates dedicated `ui_themes` table)
  const [presets, setPresets] = useState<UiThemePreset[]>(DEFAULT_THEME_PRESETS);
  const [activePresetId, setActivePresetId] = useState<string>(DEFAULT_THEME_PRESETS[0].id);
  const [brandName, setBrandName] = useState<string>(DEFAULT_THEME_PRESETS[0].brandName);
  const [primaryColor, setPrimaryColor] = useState<string>(DEFAULT_THEME_PRESETS[0].primaryColor);
  const [secondaryColor, setSecondaryColor] = useState<string>(DEFAULT_THEME_PRESETS[0].secondaryColor);
  const [accentColor, setAccentColor] = useState<string>(DEFAULT_THEME_PRESETS[0].accentColor);
  const [loginStyle, setLoginStyle] = useState<LoginVisualStyle>(DEFAULT_THEME_PRESETS[0].loginStyle);
  const [logoMark, setLogoMark] = useState<LogoMarkVariant>(DEFAULT_THEME_PRESETS[0].logoMark);
  const [logoLightUrl, setLogoLightUrl] = useState<string | null>(null);
  const [logoDarkUrl, setLogoDarkUrl] = useState<string | null>(null);
  const [faviconUrl, setFaviconUrl] = useState<string | null>(null);
  const [loginBgUrl, setLoginBgUrl] = useState<string | null>(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [newPresetName, setNewPresetName] = useState('');

  // Interactive Conversations state
  const [conversations, setConversations] = useState<MockConversation[]>(INITIAL_CONVERSATIONS);
  const [selectedConvId, setSelectedConvId] = useState<string>(INITIAL_CONVERSATIONS[0].id);
  const [convFilter, setConvFilter] = useState<ConversationFilter>('all');
  const [convSearch, setConvSearch] = useState('');
  const [composerMode, setComposerMode] = useState<'reply' | 'note'>('reply');
  const [draftText, setDraftText] = useState('');
  const [isTypingReply, setIsTypingReply] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Interactive Pipelines, Agents & Journeys state
  const [deals, setDeals] = useState<MockDeal[]>(INITIAL_DEALS);
  const [recentlyMovedDealId, setRecentlyMovedDealId] = useState<string | null>(null);
  const [agents, setAgents] = useState<MockAgent[]>(INITIAL_AGENTS);
  const [journeys, setJourneys] = useState<MockJourney[]>(INITIAL_JOURNEYS);
  const [contactSearch, setContactSearch] = useState('');

  const tokens = useMemo(
    () => computeThemeTokens(primaryColor, secondaryColor, accentColor, mode, glassOpacity),
    [primaryColor, secondaryColor, accentColor, mode, glassOpacity],
  );

  const selectedConv = useMemo(
    () => conversations.find((c) => c.id === selectedConvId) ?? conversations[0],
    [conversations, selectedConvId],
  );

  const filteredConversations = useMemo(() => {
    return conversations.filter((conv) => {
      if (convFilter === 'unread' && conv.unread === 0) return false;
      if (convFilter === 'sla' && !conv.agingMinutes) return false;
      if (convSearch.trim()) {
        const q = convSearch.toLowerCase();
        return (
          conv.contactName.toLowerCase().includes(q) ||
          conv.company.toLowerCase().includes(q) ||
          conv.lastPreview.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [conversations, convFilter, convSearch]);

  const filteredContacts = useMemo(() => {
    const q = contactSearch.trim().toLowerCase();
    if (!q) return conversations;
    return conversations.filter(
      (c) =>
        c.contactName.toLowerCase().includes(q) ||
        c.company.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q),
    );
  }, [conversations, contactSearch]);

  // Keyboard shortcut Ctrl+K / Cmd+K for Command Palette
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setCommandOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = `${brandName} · Design Lab`;
    return () => {
      document.title = prevTitle;
    };
  }, [brandName]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [selectedConv?.messages.length, isTypingReply]);

  const applyPreset = (preset: UiThemePreset) => {
    setActivePresetId(preset.id);
    setBrandName(preset.brandName);
    setPrimaryColor(preset.primaryColor);
    setSecondaryColor(preset.secondaryColor);
    setAccentColor(preset.accentColor);
    setLoginStyle(preset.loginStyle);
    setLogoMark(preset.logoMark);
    setHasUnsavedChanges(false);
    setSavedNotice(`Preset "${preset.name}" aplicado`);
    window.setTimeout(() => setSavedNotice(null), 2200);
  };

  const handleSaveTheme = () => {
    const targetName = newPresetName.trim();
    if (targetName) {
      const created: UiThemePreset = {
        id: `custom-${Date.now()}`,
        name: targetName,
        tagline: 'Tema personalizado salvo em ui_themes.',
        brandName,
        primaryColor,
        secondaryColor,
        accentColor,
        loginStyle,
        logoMark,
      };
      setPresets((prev) => [created, ...prev]);
      setActivePresetId(created.id);
      setNewPresetName('');
      setHasUnsavedChanges(false);
      setSavedNotice(`Novo tema "${targetName}" salvo em ui_themes (simulado)`);
    } else {
      setPresets((prev) =>
        prev.map((p) =>
          p.id === activePresetId
            ? { ...p, brandName, primaryColor, secondaryColor, accentColor, loginStyle, logoMark }
            : p,
        ),
      );
      setHasUnsavedChanges(false);
      setSavedNotice('Alterações salvas no tema ativo');
    }
    window.setTimeout(() => setSavedNotice(null), 2600);
  };

  const handleImageUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    setter: (url: string | null) => void,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setter(URL.createObjectURL(file));
    setHasUnsavedChanges(true);
  };

  const handleSelectConversation = (convId: string) => {
    setSelectedConvId(convId);
    setConversations((prev) =>
      prev.map((c) => (c.id === convId ? { ...c, unread: 0 } : c)),
    );
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    const content = draftText.trim();
    if (!content || !selectedConv) return;

    const now = new Date();
    const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const currentConvId = selectedConv.id;
    const currentContact = selectedConv.contactName;

    setConversations((prev) =>
      prev.map((c) =>
        c.id === currentConvId
          ? {
              ...c,
              lastPreview: composerMode === 'note' ? c.lastPreview : content,
              time,
              agingMinutes: composerMode === 'reply' ? undefined : c.agingMinutes,
              messages: [
                ...c.messages,
                {
                  id: `msg-${Date.now()}`,
                  sender: composerMode === 'note' ? 'note' : 'agent',
                  author: composerMode === 'note' ? 'Camila Rocha (nota interna)' : 'Camila Rocha',
                  text: content,
                  time,
                },
              ],
            }
          : c,
      ),
    );
    setDraftText('');

    if (composerMode === 'reply') {
      setIsTypingReply(true);
      window.setTimeout(() => {
        setIsTypingReply(false);
        const replyTime = `${String(new Date().getHours()).padStart(2, '0')}:${String(
          new Date().getMinutes(),
        ).padStart(2, '0')}`;
        setConversations((prev) =>
          prev.map((c) =>
            c.id === currentConvId
              ? {
                  ...c,
                  lastPreview: 'Recebido aqui! Muito obrigado pela agilidade.',
                  time: replyTime,
                  messages: [
                    ...c.messages,
                    {
                      id: `reply-${Date.now()}`,
                      sender: 'client',
                      author: currentContact,
                      text: 'Recebido aqui! Muito obrigado pela agilidade.',
                      time: replyTime,
                    },
                  ],
                }
              : c,
          ),
        );
      }, 1250);
    }
  };

  const handleAdvanceDeal = (dealId: string) => {
    const order: MockDeal['stageId'][] = ['lead', 'qualificacao', 'proposta', 'fechamento'];
    setDeals((prev) =>
      prev.map((d) => {
        if (d.id !== dealId) return d;
        const idx = order.indexOf(d.stageId);
        return { ...d, stageId: order[(idx + 1) % order.length], updatedAt: 'Agora' };
      }),
    );
    setRecentlyMovedDealId(dealId);
    window.setTimeout(() => setRecentlyMovedDealId(null), 900);
  };

  const activeLogoUrl = mode === 'dark' ? logoDarkUrl || logoLightUrl : logoLightUrl;
  const totalUnread = conversations.reduce((acc, c) => acc + c.unread, 0);
  const activeAgentsCount = agents.filter((a) => a.active).length;

  // Direction-driven structural geometry
  const isRailMode = direction === 'studio' || sidebarCollapsed;
  const isTranslucent = direction === 'translucent';
  const isModular = direction === 'modular' || isTranslucent;
  const isStudio = direction === 'studio';
  const panelRadius = isTranslucent ? 16 : direction === 'modular' ? 14 : isStudio ? 12 : 10;

  // Helpers for architectural translucent panels vs crisp solid panels
  const glassClass = isTranslucent
    ? mode === 'dark'
      ? 'dl-glass-panel-dark'
      : 'dl-glass-panel'
    : '';
  const panelBg = isTranslucent ? tokens.surfaceGlass : tokens.surface;
  const panelSubtleBg = isTranslucent ? tokens.surfaceGlassStrong : tokens.surfaceSubtle;
  const panelBorderColor = isTranslucent ? tokens.glassBorder : tokens.border;

  const moduleTitles: Record<ActiveModule, string> = {
    dashboard: 'Dashboard Operacional',
    conversations: 'Central de Conversas',
    pipelines: 'Pipeline Comercial',
    contacts: 'Contatos & Empresas',
    agents: 'Agentes de IA',
    journeys: 'Jornadas & Automações',
    campaigns: 'Campanhas de Disparo',
    channels: 'Canais Conectados',
    appearance: 'Aparência & White-Label',
    team: 'Equipe & Permissões',
    labels: 'Etiquetas & Procedimentos',
  };

  const commandActions = [
    { label: 'Dashboard Operacional', hint: 'Visão Geral', action: () => setActiveModule('dashboard') },
    { label: 'Central de Conversas', hint: 'Chat', action: () => setActiveModule('conversations') },
    { label: 'Pipeline Comercial (Kanban)', hint: 'Vendas', action: () => setActiveModule('pipelines') },
    { label: 'Contatos & Empresas', hint: 'Base', action: () => setActiveModule('contacts') },
    { label: 'Agentes de IA', hint: 'Automação', action: () => setActiveModule('agents') },
    { label: 'Aparência & White-Label (ui_themes)', hint: 'Admin', action: () => setActiveModule('appearance') },
    {
      label: `Alternar para Modo ${mode === 'light' ? 'Escuro' : 'Claro'}`,
      hint: 'Tema',
      action: () => setMode((m) => (m === 'light' ? 'dark' : 'light')),
    },
    ...presets.map((p) => ({
      label: `Aplicar preset "${p.name}"`,
      hint: p.primaryColor,
      action: () => applyPreset(p),
    })),
  ].filter((item) => item.label.toLowerCase().includes(commandQuery.toLowerCase()));

  const navGroups: Array<{
    section: string;
    items: Array<{
      id: ActiveModule;
      label: string;
      icon: React.ComponentType<{ className?: string }>;
      badge?: number;
      badgeAccent?: boolean;
    }>;
  }> = [
    {
      section: 'Operação',
      items: [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'conversations', label: 'Conversas', icon: MessageSquare, badge: totalUnread, badgeAccent: true },
        { id: 'pipelines', label: 'Pipelines', icon: Kanban, badge: deals.length },
        { id: 'contacts', label: 'Contatos', icon: Users, badge: conversations.length },
      ],
    },
    {
      section: 'Automação & IA',
      items: [
        { id: 'agents', label: 'Agentes de IA', icon: Bot, badge: activeAgentsCount },
        { id: 'journeys', label: 'Jornadas', icon: GitBranch },
        { id: 'campaigns', label: 'Campanhas', icon: Megaphone },
      ],
    },
    {
      section: 'Canais',
      items: [{ id: 'channels', label: 'Canais', icon: Plug, badge: INITIAL_CHANNELS.length }],
    },
  ];

  const settingsSubItems: Array<{
    id: ActiveModule;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    dot?: boolean;
  }> = [
    { id: 'appearance', label: 'Aparência & Marca', icon: Palette, dot: hasUnsavedChanges },
    { id: 'team', label: 'Equipe & Papéis', icon: ShieldCheck },
    { id: 'labels', label: 'Etiquetas', icon: Tag },
  ];

  const isSettingsActive =
    activeModule === 'appearance' || activeModule === 'team' || activeModule === 'labels';

  return (
    <div
      data-design-lab="true"
      className="h-dvh w-full flex flex-col overflow-hidden dl-morph"
      style={{
        background: isTranslucent ? tokens.ambientBackdrop : tokens.canvas,
        color: tokens.text,
      }}
    >
      {/* ─── TOP LAB STUDIO BAR ─── */}
      <div
        className={`flex-shrink-0 flex flex-wrap items-center justify-between gap-2 px-4 py-2 border-b dl-morph ${glassClass}`}
        style={{
          backgroundColor: isTranslucent ? tokens.surfaceGlassStrong : tokens.surface,
          borderColor: tokens.border,
        }}
      >
        <div className="flex flex-wrap items-center gap-2.5">
          <span
            className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-tight px-2.5 py-1 rounded-full"
            style={{
              backgroundColor: tokens.primarySoft,
              color: tokens.primarySoftText,
            }}
          >
            <Sparkles className="h-3.5 w-3.5" />
            Design Lab · React
          </span>

          {/* 4 Direction Switcher */}
          <div
            className="inline-flex flex-wrap items-center p-0.5 rounded-lg border dl-morph"
            style={{
              backgroundColor: tokens.canvas,
              borderColor: tokens.border,
            }}
          >
            {(['atelier', 'studio', 'modular', 'translucent'] as LayoutDirection[]).map((dir) => {
              const active = direction === dir;
              return (
                <button
                  key={dir}
                  type="button"
                  onClick={() => {
                    setDirection(dir);
                    if (dir !== 'studio') setSidebarCollapsed(false);
                  }}
                  className="px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer dl-interactive"
                  style={{
                    backgroundColor: active ? tokens.surface : 'transparent',
                    color: active ? tokens.text : tokens.textMuted,
                    boxShadow: active ? '0 1px 2px rgba(0,0,0,0.06)' : 'none',
                  }}
                >
                  <span className="opacity-60 mr-1 dl-tabular">{DIRECTION_META[dir].number}</span>
                  {DIRECTION_META[dir].label}
                </button>
              );
            })}
          </div>

          {/* Live Translucency Control when 04 · Vidro Arquitetônico is active */}
          {isTranslucent && (
            <div
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg border text-[11px] dl-animate-view"
              style={{ backgroundColor: tokens.canvas, borderColor: tokens.border }}
            >
              <span className="px-1" style={{ color: tokens.textMuted }}>
                Transparência:
              </span>
              {(
                [
                  { label: 'Sutil', alpha: 0.86 },
                  { label: 'Equilibrada', alpha: 0.72 },
                  { label: 'Aérea', alpha: 0.58 },
                ] as const
              ).map((opt) => {
                const active = Math.abs(glassOpacity - opt.alpha) < 0.02;
                return (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => setGlassOpacity(opt.alpha)}
                    className="px-2 py-0.5 rounded-md font-medium cursor-pointer dl-interactive"
                    style={{
                      backgroundColor: active ? tokens.primary : 'transparent',
                      color: active ? tokens.primaryFg : tokens.textMuted,
                    }}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Lab Controls */}
        <div className="flex items-center gap-2">
          {/* Quick 10 Preset Swatches */}
          <div className="hidden xl:flex items-center gap-1 mr-1">
            {presets.slice(0, 10).map((preset) => {
              const active = activePresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  title={`${preset.name} (${preset.primaryColor} / ${preset.accentColor})`}
                  onClick={() => applyPreset(preset)}
                  className="h-5 w-5 rounded-full flex items-center justify-center cursor-pointer dl-interactive"
                  style={{
                    backgroundColor: preset.primaryColor,
                    outline: active ? `2px solid ${tokens.accent}` : '1px solid rgba(0,0,0,0.14)',
                    outlineOffset: active ? '2px' : '0px',
                  }}
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: preset.accentColor }}
                  />
                </button>
              );
            })}
          </div>

          {/* Viewport toggle */}
          <div
            className="inline-flex items-center p-0.5 rounded-lg border"
            style={{ backgroundColor: tokens.canvas, borderColor: tokens.border }}
          >
            <button
              type="button"
              onClick={() => setViewport('desktop')}
              title="Visualização Desktop"
              className="p-1.5 rounded-md cursor-pointer dl-interactive"
              style={{
                backgroundColor: viewport === 'desktop' ? tokens.surface : 'transparent',
                color: viewport === 'desktop' ? tokens.text : tokens.textMuted,
              }}
            >
              <Monitor className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setViewport('mobile')}
              title="Visualização Mobile (375px)"
              className="p-1.5 rounded-md cursor-pointer dl-interactive"
              style={{
                backgroundColor: viewport === 'mobile' ? tokens.surface : 'transparent',
                color: viewport === 'mobile' ? tokens.text : tokens.textMuted,
              }}
            >
              <Smartphone className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Light / Dark Toggle */}
          <button
            type="button"
            onClick={() => setMode((m) => (m === 'light' ? 'dark' : 'light'))}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium cursor-pointer dl-interactive"
            style={{
              backgroundColor: tokens.surface,
              borderColor: tokens.border,
              color: tokens.text,
            }}
          >
            {mode === 'light' ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
            {mode === 'light' ? 'Escuro' : 'Claro'}
          </button>

          {/* ⌘K Button */}
          <button
            type="button"
            onClick={() => setCommandOpen(true)}
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs cursor-pointer dl-interactive"
            style={{
              backgroundColor: tokens.canvas,
              borderColor: tokens.border,
              color: tokens.textMuted,
            }}
          >
            <Command className="h-3 w-3" />
            <kbd
              className="text-[10px] px-1 py-0.5 rounded font-mono"
              style={{ backgroundColor: tokens.surface, color: tokens.text }}
            >
              ⌘K
            </kbd>
          </button>
        </div>
      </div>

      {/* Subtle Direction Description Strip */}
      <div
        className="flex-shrink-0 flex items-center justify-between px-4 py-1.5 text-[11px] border-b dl-morph"
        style={{
          backgroundColor: isTranslucent ? tokens.surfaceGlass : tokens.surfaceSubtle,
          borderColor: tokens.border,
          color: tokens.textMuted,
        }}
      >
        <span>
          <strong style={{ color: tokens.text }}>
            {DIRECTION_META[direction].number} · {DIRECTION_META[direction].label}:
          </strong>{' '}
          {DIRECTION_META[direction].summary}
        </span>
        {savedNotice ? (
          <span
            className="inline-flex items-center gap-1 font-medium dl-animate-view"
            style={{ color: tokens.success }}
          >
            <Check className="h-3.5 w-3.5" />
            {savedNotice}
          </span>
        ) : (
          <span className="hidden md:inline dl-tabular">
            {presets.length} paletas · Primária {primaryColor} · Secundária {secondaryColor} · Destaque {accentColor}
          </span>
        )}
      </div>

      {/* ─── WORKSPACE VIEWPORT WRAPPER ─── */}
      <div
        className="flex-1 min-h-0 flex items-center justify-center overflow-hidden dl-morph"
        style={{
          background: isTranslucent ? tokens.ambientBackdrop : tokens.canvas,
          padding: viewport === 'mobile' ? '20px 12px' : isModular ? '14px' : isStudio ? '10px' : '0px',
        }}
      >
        <div
          className="h-full flex overflow-hidden dl-morph"
          style={{
            width: viewport === 'mobile' ? '390px' : '100%',
            maxWidth: '100%',
            borderRadius: viewport === 'mobile' ? '26px' : isStudio ? '14px' : '0px',
            border:
              viewport === 'mobile'
                ? `6px solid ${tokens.borderStrong}`
                : isStudio
                  ? `1px solid ${tokens.border}`
                  : 'none',
            backgroundColor: isModular ? 'transparent' : tokens.surface,
            gap: isModular && viewport === 'desktop' ? '14px' : '0px',
            flexDirection: viewport === 'mobile' ? 'column' : 'row',
          }}
        >
          {/* ─── FULL DESKTOP NAVIGATION SIDEBAR ─── */}
          {viewport === 'desktop' && (
            <nav
              className={`flex-shrink-0 flex flex-col justify-between overflow-hidden dl-morph ${glassClass}`}
              style={{
                width: isRailMode ? '68px' : '240px',
                backgroundColor: isTranslucent
                  ? tokens.surfaceGlass
                  : isModular
                    ? tokens.surface
                    : tokens.sidebarBg,
                borderRight: isModular ? 'none' : `1px solid ${tokens.border}`,
                border: isModular ? `1px solid ${panelBorderColor}` : undefined,
                borderRadius: isModular ? `${panelRadius}px` : '0px',
              }}
            >
              {/* Brand Header */}
              <div
                className="flex-shrink-0 flex items-center justify-between px-3.5 py-3.5 border-b dl-morph"
                style={{ borderColor: tokens.border }}
              >
                <div className="flex items-center gap-2.5 overflow-hidden">
                  <div className="flex-shrink-0">
                    <BrandMark
                      variant={logoMark}
                      color={tokens.primary}
                      accent={tokens.accent}
                      customUrl={activeLogoUrl}
                      size={26}
                    />
                  </div>
                  {!isRailMode && !activeLogoUrl && (
                    <div className="truncate">
                      <div className="text-sm font-semibold tracking-tight truncate">
                        {brandName}
                      </div>
                      <div className="text-[11px]" style={{ color: tokens.textMuted }}>
                        Workspace comercial
                      </div>
                    </div>
                  )}
                </div>
                {!isStudio && (
                  <button
                    type="button"
                    onClick={() => setSidebarCollapsed((c) => !c)}
                    title={sidebarCollapsed ? 'Expandir menu' : 'Recolher menu'}
                    className="p-1.5 rounded-md cursor-pointer dl-interactive"
                    style={{ color: tokens.textMuted }}
                  >
                    {sidebarCollapsed ? (
                      <PanelLeftOpen className="h-4 w-4" />
                    ) : (
                      <PanelLeftClose className="h-4 w-4" />
                    )}
                  </button>
                )}
              </div>

              {/* Scrollable Grouped Navigation */}
              <div className="flex-1 overflow-y-auto px-2.5 py-3 space-y-4">
                {navGroups.map((group) => (
                  <div key={group.section}>
                    {!isRailMode && (
                      <div
                        className="px-2.5 mb-1.5 text-[10px] font-semibold uppercase tracking-wider"
                        style={{ color: tokens.textMuted, opacity: 0.78 }}
                      >
                        {group.section}
                      </div>
                    )}
                    <div className="space-y-0.5">
                      {group.items.map((item) => {
                        const Icon = item.icon;
                        const active = activeModule === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setActiveModule(item.id)}
                            title={isRailMode ? item.label : undefined}
                            className="relative w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] font-medium cursor-pointer dl-interactive"
                            style={{
                              justifyContent: isRailMode ? 'center' : 'flex-start',
                              backgroundColor: active ? tokens.primarySoft : 'transparent',
                              color: active ? tokens.primarySoftText : tokens.textMuted,
                            }}
                          >
                            {active && (
                              <span
                                className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full"
                                style={{ backgroundColor: tokens.primary }}
                              />
                            )}
                            <Icon className="h-[17px] w-[17px] flex-shrink-0" />
                            {!isRailMode && <span className="flex-1 text-left truncate">{item.label}</span>}
                            {!isRailMode && item.badge !== undefined && item.badge > 0 && (
                              <span
                                className="text-[10px] font-semibold px-1.5 py-0.5 rounded-md dl-tabular"
                                style={{
                                  backgroundColor: item.badgeAccent ? tokens.accent : tokens.canvas,
                                  color: item.badgeAccent ? tokens.accentFg : tokens.textMuted,
                                }}
                              >
                                {item.badge}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}

                {/* Expandable Configurações Group */}
                <div>
                  {!isRailMode && (
                    <div
                      className="px-2.5 mb-1.5 text-[10px] font-semibold uppercase tracking-wider"
                      style={{ color: tokens.textMuted, opacity: 0.78 }}
                    >
                      Sistema
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      if (isRailMode) {
                        setActiveModule('appearance');
                      } else {
                        setSettingsExpanded((e) => !e);
                      }
                    }}
                    title={isRailMode ? 'Configurações & Aparência' : undefined}
                    className="relative w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] font-medium cursor-pointer dl-interactive"
                    style={{
                      justifyContent: isRailMode ? 'center' : 'flex-start',
                      backgroundColor: isSettingsActive && isRailMode ? tokens.primarySoft : 'transparent',
                      color: isSettingsActive ? tokens.primarySoftText : tokens.textMuted,
                    }}
                  >
                    <Settings className="h-[17px] w-[17px] flex-shrink-0" />
                    {!isRailMode && (
                      <>
                        <span className="flex-1 text-left">Configurações</span>
                        {settingsExpanded ? (
                          <ChevronDown className="h-3.5 w-3.5 opacity-70" />
                        ) : (
                          <ChevronRight className="h-3.5 w-3.5 opacity-70" />
                        )}
                      </>
                    )}
                  </button>

                  {!isRailMode && settingsExpanded && (
                    <div
                      className="mt-1 ml-4 pl-2.5 border-l space-y-0.5 dl-submenu-enter"
                      style={{ borderColor: tokens.border }}
                    >
                      {settingsSubItems.map((sub) => {
                        const SubIcon = sub.icon;
                        const active = activeModule === sub.id;
                        return (
                          <button
                            key={sub.id}
                            type="button"
                            onClick={() => setActiveModule(sub.id)}
                            className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer dl-interactive"
                            style={{
                              backgroundColor: active ? tokens.primarySoft : 'transparent',
                              color: active ? tokens.primarySoftText : tokens.textMuted,
                            }}
                          >
                            <SubIcon className="h-3.5 w-3.5 flex-shrink-0" />
                            <span className="flex-1 text-left truncate">{sub.label}</span>
                            {sub.dot && (
                              <span
                                className="h-2 w-2 rounded-full"
                                style={{ backgroundColor: tokens.accent }}
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* Agent Footer */}
              <div
                className="flex-shrink-0 p-3 border-t flex items-center gap-2.5"
                style={{ borderColor: tokens.border }}
              >
                <div
                  className="h-8 w-8 rounded-full flex items-center justify-center text-xs font-semibold flex-shrink-0"
                  style={{ backgroundColor: tokens.primary, color: tokens.primaryFg }}
                >
                  CR
                </div>
                {!isRailMode && (
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-medium truncate">Camila Rocha</div>
                    <div className="text-[11px] flex items-center gap-1.5" style={{ color: tokens.textMuted }}>
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: tokens.success }}
                      />
                      Online · {brandName}
                    </div>
                  </div>
                )}
              </div>
            </nav>
          )}

          {/* ─── MOBILE TOP HEADER ─── */}
          {viewport === 'mobile' && (
            <div
              className={`flex-shrink-0 flex items-center justify-between px-4 py-3 border-b ${glassClass}`}
              style={{ backgroundColor: panelBg, borderColor: tokens.border }}
            >
              <div className="flex items-center gap-2">
                <BrandMark
                  variant={logoMark}
                  color={tokens.primary}
                  accent={tokens.accent}
                  customUrl={activeLogoUrl}
                  size={22}
                />
                {!activeLogoUrl && (
                  <span className="text-sm font-semibold tracking-tight">{brandName}</span>
                )}
              </div>
              <span
                className="text-[11px] font-medium px-2 py-0.5 rounded-full"
                style={{ backgroundColor: tokens.primarySoft, color: tokens.primarySoftText }}
              >
                {moduleTitles[activeModule]}
              </span>
            </div>
          )}

          {/* ─── MAIN CONTENT AREA ─── */}
          <div className="flex-1 min-w-0 min-h-0 flex flex-col overflow-hidden">
            {/* Direction 02 (Studio) optional slim 44px utility bar */}
            {isStudio && viewport === 'desktop' && (
              <div
                className="flex-shrink-0 h-11 px-4 flex items-center justify-between border-b dl-morph"
                style={{ backgroundColor: tokens.surfaceSubtle, borderColor: tokens.border }}
              >
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-semibold">{brandName}</span>
                  <span style={{ color: tokens.textMuted }}>/</span>
                  <span style={{ color: tokens.textMuted }}>{moduleTitles[activeModule]}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setCommandOpen(true)}
                  className="inline-flex items-center gap-2 px-3 py-1 rounded-md border text-xs cursor-pointer dl-interactive"
                  style={{
                    backgroundColor: tokens.surface,
                    borderColor: tokens.border,
                    color: tokens.textMuted,
                  }}
                >
                  <Search className="h-3.5 w-3.5" />
                  <span>Buscar tela, contato ou tema…</span>
                  <span className="text-[10px] font-mono opacity-75">⌘K</span>
                </button>
              </div>
            )}

            {/* ══════════════════════════════════════════════════════════════════
                MODULE: DASHBOARD OPERACIONAL
               ══════════════════════════════════════════════════════════════════ */}
            {activeModule === 'dashboard' && (
              <div
                key={`dash-${direction}`}
                className={`flex-1 min-h-0 overflow-y-auto p-5 space-y-5 dl-animate-view dl-morph ${isModular ? '' : ''}`}
                style={{ backgroundColor: isModular ? 'transparent' : tokens.surface }}
              >
                <div
                  className={`p-5 rounded-2xl border dl-morph ${glassClass}`}
                  style={{
                    backgroundColor: panelBg,
                    borderColor: panelBorderColor,
                    borderRadius: `${panelRadius}px`,
                  }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-semibold tracking-tight">Bom dia, Camila</h2>
                      <p className="text-xs mt-0.5" style={{ color: tokens.textMuted }}>
                        Resumo operacional de hoje em {brandName} — números limpos, sem ruído visual.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveModule('conversations')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer dl-interactive"
                      style={{ backgroundColor: tokens.primary, color: tokens.primaryFg }}
                    >
                      Abrir fila de conversas
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {/* Clean Editorial KPI Strip (ZERO rainbow icon boxes!) */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-5">
                    {[
                      { label: 'Conversas ativas', value: '24', delta: '+12% hoje', tone: 'neutral' },
                      { label: 'Tempo médio 1ª resposta', value: '2m 18s', delta: 'Dentro do SLA', tone: 'success' },
                      { label: 'Pipeline em aberto', value: formatBRL(deals.reduce((s, d) => s + d.value, 0)), delta: `${deals.length} negócios`, tone: 'accent' },
                      { label: 'Resolução via IA', value: '81%', delta: `${activeAgentsCount} agentes ativos`, tone: 'neutral' },
                    ].map((kpi) => (
                      <div
                        key={kpi.label}
                        className="p-4 rounded-xl border dl-morph"
                        style={{
                          backgroundColor: panelSubtleBg,
                          borderColor: tokens.border,
                        }}
                      >
                        <div className="text-[11px] font-medium" style={{ color: tokens.textMuted }}>
                          {kpi.label}
                        </div>
                        <div className="text-2xl font-semibold tracking-tight mt-1.5 dl-tabular">
                          {kpi.value}
                        </div>
                        <div
                          className="text-[11px] font-medium mt-1.5"
                          style={{
                            color:
                              kpi.tone === 'success'
                                ? tokens.success
                                : kpi.tone === 'accent'
                                  ? tokens.accentSoftText
                                  : tokens.textMuted,
                          }}
                        >
                          {kpi.delta}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Volume Chart Card */}
                <div
                  className={`p-5 rounded-2xl border dl-morph ${glassClass}`}
                  style={{
                    backgroundColor: panelBg,
                    borderColor: panelBorderColor,
                    borderRadius: `${panelRadius}px`,
                  }}
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <BarChart3 className="h-4 w-4" style={{ color: tokens.primary }} />
                      <h3 className="text-sm font-semibold">Volume de Atendimentos (7 dias)</h3>
                    </div>
                    <span className="text-xs dl-tabular" style={{ color: tokens.textMuted }}>
                      Total: 412 conversas
                    </span>
                  </div>
                  <div className="h-44 flex items-end justify-between gap-3 pt-4">
                    {WEEKLY_VOLUME.map((bar) => {
                      const pct = Math.round((bar.count / 90) * 100);
                      const isToday = bar.day === 'Hoje';
                      return (
                        <div key={bar.day} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                          <span className="text-[11px] font-medium dl-tabular" style={{ color: tokens.textMuted }}>
                            {bar.count}
                          </span>
                          <div
                            className="w-full max-w-[44px] rounded-t-lg dl-morph"
                            style={{
                              height: `${pct}%`,
                              backgroundColor: isToday ? tokens.accent : tokens.primary,
                              opacity: isToday ? 1 : 0.82,
                            }}
                          />
                          <span className="text-[11px]" style={{ color: tokens.textMuted }}>
                            {bar.day}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* ══════════════════════════════════════════════════════════════════
                MODULE: CENTRAL DE CONVERSAS (INTERACTIVE CHAT)
               ══════════════════════════════════════════════════════════════════ */}
            {activeModule === 'conversations' && (
              <div
                key={`conv-${direction}`}
                className="flex-1 min-h-0 flex overflow-hidden dl-animate-view"
                style={{ gap: isModular && viewport === 'desktop' ? '14px' : '0px' }}
              >
                {/* Conversation List Column */}
                <section
                  className={`flex flex-col min-h-0 overflow-hidden dl-morph ${glassClass}`}
                  style={{
                    width: viewport === 'mobile' ? '100%' : '308px',
                    display: viewport === 'mobile' && selectedConv ? 'none' : 'flex',
                    backgroundColor: panelBg,
                    borderRight: isModular ? 'none' : `1px solid ${tokens.border}`,
                    border: isModular ? `1px solid ${panelBorderColor}` : undefined,
                    borderRadius: isModular ? `${panelRadius}px` : '0px',
                  }}
                >
                  <div className="p-3.5 border-b space-y-2.5" style={{ borderColor: tokens.border }}>
                    <div className="flex items-center justify-between">
                      <h2 className="text-sm font-semibold tracking-tight">Conversas</h2>
                      <span
                        className="text-[11px] font-medium px-2 py-0.5 rounded-full dl-tabular"
                        style={{ backgroundColor: tokens.secondary, color: tokens.secondaryFg }}
                      >
                        {filteredConversations.length} ativas
                      </span>
                    </div>

                    <div
                      className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg border"
                      style={{ backgroundColor: panelSubtleBg, borderColor: tokens.border }}
                    >
                      <Search className="h-3.5 w-3.5 flex-shrink-0" style={{ color: tokens.textMuted }} />
                      <input
                        type="search"
                        value={convSearch}
                        onChange={(e) => setConvSearch(e.target.value)}
                        placeholder="Filtrar por nome ou empresa…"
                        className="w-full text-xs outline-none bg-transparent"
                      />
                    </div>

                    <div className="flex items-center gap-1">
                      {(
                        [
                          { id: 'all', label: 'Todas' },
                          { id: 'unread', label: 'Não lidas' },
                          { id: 'sla', label: 'SLA aberto' },
                        ] as const
                      ).map((tab) => {
                        const active = convFilter === tab.id;
                        return (
                          <button
                            key={tab.id}
                            type="button"
                            onClick={() => setConvFilter(tab.id)}
                            className="px-2.5 py-1 rounded-md text-[11px] font-medium cursor-pointer dl-interactive"
                            style={{
                              backgroundColor: active ? tokens.primary : 'transparent',
                              color: active ? tokens.primaryFg : tokens.textMuted,
                            }}
                          >
                            {tab.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex-1 overflow-y-auto p-2 space-y-1">
                    {filteredConversations.map((conv) => {
                      const active = conv.id === selectedConv?.id;
                      return (
                        <button
                          key={conv.id}
                          type="button"
                          onClick={() => handleSelectConversation(conv.id)}
                          className="w-full text-left p-3 rounded-xl border cursor-pointer dl-interactive"
                          style={{
                            backgroundColor: active ? tokens.primarySoft : 'transparent',
                            borderColor: active ? tokens.borderStrong : 'transparent',
                          }}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div
                                className="h-8 w-8 rounded-full flex items-center justify-center text-[11px] font-semibold flex-shrink-0"
                                style={{
                                  backgroundColor: active ? tokens.primary : tokens.secondary,
                                  color: active ? tokens.primaryFg : tokens.secondaryFg,
                                }}
                              >
                                {conv.initials}
                              </div>
                              <div className="min-w-0">
                                <div className="text-[13px] font-semibold truncate">{conv.contactName}</div>
                                <div className="text-[11px] truncate" style={{ color: tokens.textMuted }}>
                                  {conv.company}
                                </div>
                              </div>
                            </div>
                            <span className="text-[11px] flex-shrink-0 dl-tabular" style={{ color: tokens.textMuted }}>
                              {conv.time}
                            </span>
                          </div>

                          <p className="text-xs mt-2 line-clamp-2 leading-relaxed" style={{ color: tokens.textMuted }}>
                            {conv.lastPreview}
                          </p>

                          <div className="flex items-center justify-between mt-2.5">
                            <div className="flex items-center gap-1.5">
                              <span
                                className="text-[10px] font-medium px-1.5 py-0.5 rounded"
                                style={{
                                  backgroundColor: panelSubtleBg,
                                  color: tokens.textMuted,
                                  border: `1px solid ${tokens.border}`,
                                }}
                              >
                                {conv.channel}
                              </span>
                              {conv.agingMinutes && (
                                <span
                                  className="inline-flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded dl-tabular"
                                  style={{ backgroundColor: tokens.warningSoft, color: tokens.warning }}
                                >
                                  <span
                                    className="h-1.5 w-1.5 rounded-full dl-sla-dot"
                                    style={{ backgroundColor: tokens.warning }}
                                  />
                                  {conv.agingMinutes} min
                                </span>
                              )}
                            </div>
                            {conv.unread > 0 && (
                              <span
                                className="h-5 min-w-5 px-1.5 rounded-full inline-flex items-center justify-center text-[10px] font-semibold dl-tabular"
                                style={{ backgroundColor: tokens.accent, color: tokens.accentFg }}
                              >
                                {conv.unread}
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>

                {/* Active Thread Column */}
                {selectedConv && (
                  <section
                    className={`flex-1 min-w-0 flex flex-col min-h-0 overflow-hidden dl-morph ${glassClass}`}
                    style={{
                      backgroundColor: panelBg,
                      border: isModular && viewport === 'desktop' ? `1px solid ${panelBorderColor}` : undefined,
                      borderRadius: isModular && viewport === 'desktop' ? `${panelRadius}px` : '0px',
                    }}
                  >
                    <div
                      className="flex-shrink-0 flex items-center justify-between px-5 py-3.5 border-b"
                      style={{ borderColor: tokens.border }}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className="h-9 w-9 rounded-full flex items-center justify-center text-xs font-semibold flex-shrink-0"
                          style={{ backgroundColor: tokens.primary, color: tokens.primaryFg }}
                        >
                          {selectedConv.initials}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <h3 className="text-sm font-semibold truncate">{selectedConv.contactName}</h3>
                            <span
                              className="text-[11px] font-medium px-2 py-0.5 rounded-full hidden sm:inline"
                              style={{ backgroundColor: tokens.accentSoft, color: tokens.accentSoftText }}
                            >
                              {selectedConv.stage} · {formatBRL(selectedConv.dealValue)}
                            </span>
                          </div>
                          <div className="text-xs truncate" style={{ color: tokens.textMuted }}>
                            {selectedConv.company} · {selectedConv.channel}
                          </div>
                        </div>
                      </div>

                      {viewport === 'desktop' && (
                        <button
                          type="button"
                          onClick={() => setContextOpen((o) => !o)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium cursor-pointer dl-interactive"
                          style={{
                            borderColor: tokens.border,
                            color: tokens.textMuted,
                            backgroundColor: panelSubtleBg,
                          }}
                        >
                          {contextOpen ? (
                            <PanelRightClose className="h-3.5 w-3.5" />
                          ) : (
                            <PanelRightOpen className="h-3.5 w-3.5" />
                          )}
                          <span>Contexto</span>
                        </button>
                      )}
                    </div>

                    <div
                      key={selectedConv.id}
                      className="flex-1 overflow-y-auto px-5 py-5 space-y-3.5 dl-animate-view"
                      style={{
                        backgroundColor: isTranslucent ? 'transparent' : tokens.surfaceSubtle,
                      }}
                    >
                      {selectedConv.messages.map((msg) => {
                        const isAgent = msg.sender === 'agent';
                        const isNote = msg.sender === 'note';
                        return (
                          <div
                            key={msg.id}
                            className={`flex dl-animate-msg ${isAgent ? 'justify-end' : 'justify-start'}`}
                          >
                            <div
                              className="max-w-[78%] rounded-2xl px-4 py-2.5 border"
                              style={{
                                backgroundColor: isNote
                                  ? tokens.warningSoft
                                  : isAgent
                                    ? tokens.primary
                                    : panelSubtleBg,
                                color: isNote ? tokens.text : isAgent ? tokens.primaryFg : tokens.text,
                                borderColor: isNote
                                  ? tokens.warning
                                  : isAgent
                                    ? 'transparent'
                                    : tokens.border,
                                borderStyle: isNote ? 'dashed' : 'solid',
                              }}
                            >
                              {isNote && (
                                <div
                                  className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide mb-1"
                                  style={{ color: tokens.warning }}
                                >
                                  <Lock className="h-3 w-3" />
                                  Nota interna da equipe
                                </div>
                              )}
                              <p className="text-[13px] leading-relaxed">{msg.text}</p>
                              <div
                                className="text-[10px] mt-1.5 text-right dl-tabular"
                                style={{ opacity: isAgent ? 0.78 : 0.6 }}
                              >
                                {msg.time}
                              </div>
                            </div>
                          </div>
                        );
                      })}

                      {isTypingReply && (
                        <div className="flex justify-start dl-animate-msg">
                          <div
                            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl border"
                            style={{ backgroundColor: panelSubtleBg, borderColor: tokens.border }}
                          >
                            <span className="h-1.5 w-1.5 rounded-full dl-typing-dot" style={{ backgroundColor: tokens.textMuted }} />
                            <span className="h-1.5 w-1.5 rounded-full dl-typing-dot" style={{ backgroundColor: tokens.textMuted }} />
                            <span className="h-1.5 w-1.5 rounded-full dl-typing-dot" style={{ backgroundColor: tokens.textMuted }} />
                          </div>
                        </div>
                      )}
                      <div ref={messagesEndRef} />
                    </div>

                    <form
                      onSubmit={handleSendMessage}
                      className="flex-shrink-0 p-3.5 border-t"
                      style={{ borderColor: tokens.border }}
                    >
                      <div
                        className="rounded-xl border p-2.5 dl-morph"
                        style={{
                          backgroundColor: composerMode === 'note' ? tokens.warningSoft : panelSubtleBg,
                          borderColor: composerMode === 'note' ? tokens.warning : tokens.borderStrong,
                        }}
                      >
                        <div className="flex items-center gap-1.5 mb-2">
                          <button
                            type="button"
                            onClick={() => setComposerMode('reply')}
                            className="px-2 py-0.5 rounded-md text-[11px] font-medium cursor-pointer dl-interactive"
                            style={{
                              backgroundColor: composerMode === 'reply' ? tokens.surface : 'transparent',
                              color: composerMode === 'reply' ? tokens.text : tokens.textMuted,
                            }}
                          >
                            Responder cliente
                          </button>
                          <button
                            type="button"
                            onClick={() => setComposerMode('note')}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium cursor-pointer dl-interactive"
                            style={{
                              backgroundColor: composerMode === 'note' ? tokens.surface : 'transparent',
                              color: composerMode === 'note' ? tokens.warning : tokens.textMuted,
                            }}
                          >
                            <Lock className="h-3 w-3" />
                            Nota interna
                          </button>
                        </div>
                        <div className="flex items-end gap-2">
                          <input
                            type="text"
                            value={draftText}
                            onChange={(e) => setDraftText(e.target.value)}
                            placeholder={
                              composerMode === 'note'
                                ? 'Escreva uma nota privada para a equipe…'
                                : `Enviar mensagem para ${selectedConv.contactName}…`
                            }
                            className="flex-1 text-sm py-1.5 outline-none bg-transparent"
                          />
                          <button
                            type="submit"
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer dl-interactive"
                            style={{
                              backgroundColor: composerMode === 'note' ? tokens.warning : tokens.primary,
                              color: composerMode === 'note' ? '#FFFFFF' : tokens.primaryFg,
                            }}
                          >
                            <Send className="h-3.5 w-3.5" />
                            <span>Enviar</span>
                          </button>
                        </div>
                      </div>
                    </form>
                  </section>
                )}

                {/* Right Contact Context Drawer */}
                {viewport === 'desktop' && contextOpen && selectedConv && (
                  <aside
                    className={`w-[268px] flex-shrink-0 flex flex-col overflow-y-auto p-4 space-y-4 dl-animate-drawer dl-morph ${glassClass}`}
                    style={{
                      backgroundColor: panelBg,
                      borderLeft: isModular ? 'none' : `1px solid ${tokens.border}`,
                      border: isModular ? `1px solid ${panelBorderColor}` : undefined,
                      borderRadius: isModular ? `${panelRadius}px` : '0px',
                    }}
                  >
                    <div>
                      <div className="text-[11px] font-semibold uppercase tracking-wider mb-3" style={{ color: tokens.textMuted }}>
                        Contexto do Contato
                      </div>
                      <div className="space-y-2.5 text-xs">
                        <div className="flex items-center gap-2.5">
                          <Building2 className="h-3.5 w-3.5 flex-shrink-0" style={{ color: tokens.textMuted }} />
                          <span>{selectedConv.company}</span>
                        </div>
                        <div className="flex items-center gap-2.5 dl-tabular">
                          <Phone className="h-3.5 w-3.5 flex-shrink-0" style={{ color: tokens.textMuted }} />
                          <span>{selectedConv.phone}</span>
                        </div>
                        <div className="flex items-center gap-2.5">
                          <Mail className="h-3.5 w-3.5 flex-shrink-0" style={{ color: tokens.textMuted }} />
                          <span className="truncate">{selectedConv.email}</span>
                        </div>
                      </div>
                    </div>

                    <div
                      className="p-3.5 rounded-xl border space-y-2"
                      style={{ backgroundColor: panelSubtleBg, borderColor: tokens.border }}
                    >
                      <div className="flex items-center justify-between text-[11px]" style={{ color: tokens.textMuted }}>
                        <span>Negócio vinculado</span>
                        <span className="font-medium" style={{ color: tokens.accentSoftText }}>
                          {selectedConv.stage}
                        </span>
                      </div>
                      <div className="text-lg font-semibold tracking-tight dl-tabular">
                        {formatBRL(selectedConv.dealValue)}
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveModule('pipelines')}
                        className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer dl-interactive"
                        style={{
                          backgroundColor: tokens.surface,
                          borderColor: tokens.border,
                          color: tokens.text,
                        }}
                      >
                        Ver no Pipeline
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    </div>

                    <div>
                      <div className="text-[11px] font-semibold uppercase tracking-wider mb-2" style={{ color: tokens.textMuted }}>
                        Etiquetas
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedConv.tags.map((tag) => (
                          <span
                            key={tag}
                            className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-1 rounded-md border"
                            style={{
                              backgroundColor: tag === 'VIP' ? tokens.accentSoft : panelSubtleBg,
                              color: tag === 'VIP' ? tokens.accentSoftText : tokens.text,
                              borderColor: tag === 'VIP' ? 'transparent' : tokens.border,
                            }}
                          >
                            <Tag className="h-2.5 w-2.5" />
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </aside>
                )}
              </div>
            )}

            {/* ══════════════════════════════════════════════════════════════════
                MODULE: PIPELINE COMERCIAL (KANBAN)
               ══════════════════════════════════════════════════════════════════ */}
            {activeModule === 'pipelines' && (
              <div
                key={`pipe-${direction}`}
                className="flex-1 min-h-0 flex flex-col overflow-hidden dl-animate-view dl-morph"
                style={{ backgroundColor: isModular ? 'transparent' : tokens.surface }}
              >
                <div
                  className={`flex-shrink-0 flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b ${glassClass}`}
                  style={{
                    backgroundColor: panelBg,
                    borderColor: panelBorderColor,
                    borderRadius: isModular ? `${panelRadius}px` : '0px',
                    border: isModular ? `1px solid ${panelBorderColor}` : undefined,
                    marginBottom: isModular ? '14px' : '0px',
                  }}
                >
                  <div>
                    <h2 className="text-base font-semibold tracking-tight">Pipeline Comercial</h2>
                    <p className="text-xs mt-0.5" style={{ color: tokens.textMuted }}>
                      Clique em &ldquo;Avançar etapa&rdquo; em qualquer negócio para sentir a transição fluida.
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-[11px]" style={{ color: tokens.textMuted }}>
                      Valor total em aberto
                    </div>
                    <div className="text-base font-semibold dl-tabular">
                      {formatBRL(deals.reduce((sum, d) => sum + d.value, 0))}
                    </div>
                  </div>
                </div>

                <div className="flex-1 overflow-x-auto overflow-y-hidden pb-2">
                  <div className="h-full flex gap-3.5 min-w-max">
                    {PIPELINE_STAGES.map((stage) => {
                      const stageDeals = deals.filter((d) => d.stageId === stage.id);
                      const stageSum = stageDeals.reduce((sum, d) => sum + d.value, 0);
                      return (
                        <div
                          key={stage.id}
                          className={`w-[276px] flex flex-col rounded-2xl border overflow-hidden dl-morph ${glassClass}`}
                          style={{
                            backgroundColor: panelBg,
                            borderColor: panelBorderColor,
                          }}
                        >
                          <div
                            className="px-3.5 py-3 border-b flex items-center justify-between"
                            style={{ borderColor: tokens.border }}
                          >
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-semibold">{stage.label}</span>
                              <span
                                className="text-[11px] px-1.5 py-0.5 rounded-md dl-tabular"
                                style={{ backgroundColor: panelSubtleBg, color: tokens.textMuted }}
                              >
                                {stageDeals.length}
                              </span>
                            </div>
                            <span className="text-xs font-medium dl-tabular" style={{ color: tokens.textMuted }}>
                              {formatBRL(stageSum)}
                            </span>
                          </div>

                          <div className="flex-1 overflow-y-auto p-2.5 space-y-2.5">
                            {stageDeals.map((deal) => {
                              const justMoved = recentlyMovedDealId === deal.id;
                              return (
                                <div
                                  key={deal.id}
                                  className="p-3.5 rounded-xl border dl-animate-msg dl-morph"
                                  style={{
                                    backgroundColor: panelSubtleBg,
                                    borderColor: justMoved ? tokens.accent : tokens.border,
                                  }}
                                >
                                  <div className="flex items-start justify-between gap-2">
                                    <div className="text-[13px] font-semibold leading-snug">{deal.title}</div>
                                    {deal.priority === 'vip' && (
                                      <span
                                        className="text-[10px] font-semibold px-1.5 py-0.5 rounded"
                                        style={{ backgroundColor: tokens.accentSoft, color: tokens.accentSoftText }}
                                      >
                                        VIP
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-xs mt-1" style={{ color: tokens.textMuted }}>
                                    {deal.company} · {deal.contact}
                                  </div>

                                  <div
                                    className="flex items-center justify-between mt-3 pt-2.5 border-t"
                                    style={{ borderColor: tokens.border }}
                                  >
                                    <span className="text-sm font-semibold dl-tabular">{formatBRL(deal.value)}</span>
                                    <button
                                      type="button"
                                      onClick={() => handleAdvanceDeal(deal.id)}
                                      className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-1 rounded-md cursor-pointer dl-interactive"
                                      style={{ backgroundColor: tokens.primarySoft, color: tokens.primarySoftText }}
                                    >
                                      Avançar etapa
                                      <ArrowRight className="h-3 w-3" />
                                    </button>
                                  </div>

                                  <div className="flex items-center justify-between mt-2 text-[10px]" style={{ color: tokens.textMuted }}>
                                    <span>{deal.channel}</span>
                                    <span className="inline-flex items-center gap-1">
                                      <Clock className="h-2.5 w-2.5" />
                                      {deal.updatedAt}
                                    </span>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* ══════════════════════════════════════════════════════════════════
                MODULE: CONTATOS & EMPRESAS
               ══════════════════════════════════════════════════════════════════ */}
            {activeModule === 'contacts' && (
              <div
                key={`contacts-${direction}`}
                className="flex-1 min-h-0 overflow-y-auto dl-animate-view"
                style={{ backgroundColor: isModular ? 'transparent' : tokens.surface }}
              >
                <div
                  className={`p-5 border dl-morph ${glassClass}`}
                  style={{
                    backgroundColor: panelBg,
                    borderColor: panelBorderColor,
                    borderRadius: isModular ? `${panelRadius}px` : '0px',
                  }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b" style={{ borderColor: tokens.border }}>
                    <div>
                      <h2 className="text-base font-semibold tracking-tight">Contatos & Empresas</h2>
                      <p className="text-xs mt-0.5" style={{ color: tokens.textMuted }}>
                        Tabela respirável sem excesso de linhas verticais ou bordas pesadas.
                      </p>
                    </div>
                    <div
                      className="flex items-center gap-2 px-3 py-1.5 rounded-lg border w-64"
                      style={{ backgroundColor: panelSubtleBg, borderColor: tokens.border }}
                    >
                      <Search className="h-3.5 w-3.5" style={{ color: tokens.textMuted }} />
                      <input
                        type="search"
                        value={contactSearch}
                        onChange={(e) => setContactSearch(e.target.value)}
                        placeholder="Buscar contato ou empresa…"
                        className="w-full text-xs outline-none bg-transparent"
                      />
                    </div>
                  </div>

                  <div className="divide-y mt-2" style={{ borderColor: tokens.border }}>
                    {filteredContacts.map((c) => (
                      <div
                        key={c.id}
                        className="py-3.5 flex flex-wrap items-center justify-between gap-3"
                        style={{ borderColor: tokens.border }}
                      >
                        <div className="flex items-center gap-3 min-w-[220px]">
                          <div
                            className="h-9 w-9 rounded-full flex items-center justify-center text-xs font-semibold"
                            style={{ backgroundColor: tokens.secondary, color: tokens.secondaryFg }}
                          >
                            {c.initials}
                          </div>
                          <div>
                            <div className="text-sm font-semibold">{c.contactName}</div>
                            <div className="text-xs" style={{ color: tokens.textMuted }}>
                              {c.company} · {c.email}
                            </div>
                          </div>
                        </div>

                        <div className="text-xs dl-tabular" style={{ color: tokens.textMuted }}>
                          {c.phone}
                        </div>

                        <span
                          className="text-[11px] font-medium px-2.5 py-1 rounded-full"
                          style={{ backgroundColor: tokens.accentSoft, color: tokens.accentSoftText }}
                        >
                          {c.stage} · {formatBRL(c.dealValue)}
                        </span>

                        <button
                          type="button"
                          onClick={() => {
                            handleSelectConversation(c.id);
                            setActiveModule('conversations');
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer dl-interactive"
                          style={{
                            backgroundColor: panelSubtleBg,
                            borderColor: tokens.border,
                            color: tokens.text,
                          }}
                        >
                          <MessageSquare className="h-3.5 w-3.5" />
                          Abrir chat
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ══════════════════════════════════════════════════════════════════
                MODULE: AGENTES DE IA / JORNADAS / CANAIS / CAMPANHAS / TEAM / LABELS
               ══════════════════════════════════════════════════════════════════ */}
            {(activeModule === 'agents' ||
              activeModule === 'journeys' ||
              activeModule === 'channels' ||
              activeModule === 'campaigns' ||
              activeModule === 'team' ||
              activeModule === 'labels') && (
              <div
                key={`sub-${activeModule}-${direction}`}
                className="flex-1 min-h-0 overflow-y-auto dl-animate-view"
                style={{ backgroundColor: isModular ? 'transparent' : tokens.surface }}
              >
                <div
                  className={`p-5 border space-y-4 dl-morph ${glassClass}`}
                  style={{
                    backgroundColor: panelBg,
                    borderColor: panelBorderColor,
                    borderRadius: isModular ? `${panelRadius}px` : '0px',
                  }}
                >
                  <div className="pb-4 border-b" style={{ borderColor: tokens.border }}>
                    <h2 className="text-base font-semibold tracking-tight">{moduleTitles[activeModule]}</h2>
                    <p className="text-xs mt-0.5" style={{ color: tokens.textMuted }}>
                      Prévia estrutural seguindo os mesmos tokens dinâmicos e respiro do sistema.
                    </p>
                  </div>

                  {activeModule === 'agents' && (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                      {agents.map((ag) => (
                        <div
                          key={ag.id}
                          className="p-4 rounded-xl border space-y-3 dl-morph"
                          style={{ backgroundColor: panelSubtleBg, borderColor: tokens.border }}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="text-sm font-semibold">{ag.name}</div>
                              <div className="text-[11px] mt-0.5" style={{ color: tokens.textMuted }}>
                                {ag.channel}
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                setAgents((prev) =>
                                  prev.map((item) =>
                                    item.id === ag.id ? { ...item, active: !item.active } : item,
                                  ),
                                )
                              }
                              className="px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer dl-interactive"
                              style={{
                                backgroundColor: ag.active ? tokens.successSoft : tokens.canvas,
                                color: ag.active ? tokens.success : tokens.textMuted,
                              }}
                            >
                              {ag.active ? 'Ativo' : 'Pausado'}
                            </button>
                          </div>
                          <p className="text-xs leading-relaxed" style={{ color: tokens.textMuted }}>
                            {ag.role}
                          </p>
                          <div
                            className="flex items-center justify-between pt-2.5 border-t text-xs dl-tabular"
                            style={{ borderColor: tokens.border }}
                          >
                            <span>{ag.conversationsToday} chats hoje</span>
                            <span className="font-semibold" style={{ color: tokens.primarySoftText }}>
                              {ag.resolutionRate} resolução
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {activeModule === 'journeys' && (
                    <div className="space-y-2.5">
                      {journeys.map((jn) => (
                        <div
                          key={jn.id}
                          className="p-4 rounded-xl border flex flex-wrap items-center justify-between gap-3"
                          style={{ backgroundColor: panelSubtleBg, borderColor: tokens.border }}
                        >
                          <div>
                            <div className="text-sm font-semibold">{jn.name}</div>
                            <div className="text-xs mt-0.5" style={{ color: tokens.textMuted }}>
                              Gatilho: {jn.trigger} · <span className="dl-tabular">{jn.runsWeek} execuções/semana</span>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setJourneys((prev) =>
                                prev.map((item) =>
                                  item.id === jn.id ? { ...item, active: !item.active } : item,
                                ),
                              )
                            }
                            className="px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer dl-interactive"
                            style={{
                              backgroundColor: jn.active ? tokens.primary : tokens.canvas,
                              color: jn.active ? tokens.primaryFg : tokens.textMuted,
                            }}
                          >
                            {jn.active ? 'Rodando' : 'Ativar fluxo'}
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {activeModule === 'channels' && (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                      {INITIAL_CHANNELS.map((ch) => (
                        <div
                          key={ch.id}
                          className="p-4 rounded-xl border space-y-2.5"
                          style={{ backgroundColor: panelSubtleBg, borderColor: tokens.border }}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold">{ch.provider}</span>
                            <span
                              className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
                              style={{
                                backgroundColor:
                                  ch.status === 'connected' ? tokens.successSoft : tokens.warningSoft,
                                color: ch.status === 'connected' ? tokens.success : tokens.warning,
                              }}
                            >
                              {ch.status === 'connected' ? 'Conectado' : 'Reconectar'}
                            </span>
                          </div>
                          <div className="text-sm font-semibold">{ch.name}</div>
                          <div className="text-xs dl-tabular" style={{ color: tokens.textMuted }}>
                            {ch.identifier} · {ch.messagesToday} msgs hoje
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {(activeModule === 'campaigns' ||
                    activeModule === 'team' ||
                    activeModule === 'labels') && (
                    <div
                      className="p-6 rounded-xl border text-center space-y-2"
                      style={{ backgroundColor: panelSubtleBg, borderColor: tokens.border }}
                    >
                      <div className="text-sm font-semibold">
                        Superfície pronta para herdar os tokens de {brandName}
                      </div>
                      <p className="text-xs max-w-md mx-auto" style={{ color: tokens.textMuted }}>
                        Todas as telas secundárias do CRM herdam automaticamente o novo shell, a tipografia tabular, a transparência escolhida e as 3 cores salvas em <code className="font-mono">ui_themes</code>.
                      </p>
                      <button
                        type="button"
                        onClick={() => setActiveModule('appearance')}
                        className="mt-2 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer dl-interactive"
                        style={{ backgroundColor: tokens.primary, color: tokens.primaryFg }}
                      >
                        <Palette className="h-3.5 w-3.5" />
                        Personalizar cores e marca
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ══════════════════════════════════════════════════════════════════
                MODULE: APARÊNCIA & WHITE-LABEL (`ui_themes` TABLE MANAGER)
               ══════════════════════════════════════════════════════════════════ */}
            {activeModule === 'appearance' && (
              <div
                key={`app-${direction}`}
                className="flex-1 min-h-0 overflow-y-auto dl-animate-view dl-morph"
                style={{ backgroundColor: isModular ? 'transparent' : tokens.surface }}
              >
                <div
                  className={`max-w-5xl mx-auto p-5 space-y-5 ${glassClass}`}
                  style={{
                    backgroundColor: isModular ? panelBg : 'transparent',
                    border: isModular ? `1px solid ${panelBorderColor}` : 'none',
                    borderRadius: isModular ? `${panelRadius}px` : '0px',
                  }}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b" style={{ borderColor: tokens.border }}>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-lg font-semibold tracking-tight">Aparência & White-Label</h2>
                        {hasUnsavedChanges && (
                          <span
                            className="text-[11px] font-medium px-2 py-0.5 rounded-full"
                            style={{ backgroundColor: tokens.warningSoft, color: tokens.warning }}
                          >
                            Alterações não salvas
                          </span>
                        )}
                      </div>
                      <p className="text-xs mt-1" style={{ color: tokens.textMuted }}>
                        Tabela dedicada <code className="font-mono">ui_themes</code> — 10 presets curados + 3 cores livres que geram Modo Claro, Escuro e contraste WCAG AA automaticamente.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={handleSaveTheme}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer dl-interactive"
                      style={{ backgroundColor: tokens.primary, color: tokens.primaryFg }}
                    >
                      <Check className="h-3.5 w-3.5" />
                      Salvar tema
                    </button>
                  </div>

                  {/* 10 Saved Presets Grid */}
                  <div>
                    <div className="text-xs font-semibold mb-2.5">
                      Presets salvos em <code className="font-mono">ui_themes</code> ({presets.length} opções)
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
                      {presets.map((preset) => {
                        const active = preset.id === activePresetId;
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() => applyPreset(preset)}
                            className="p-3 rounded-xl border text-left cursor-pointer dl-interactive"
                            style={{
                              backgroundColor: active ? tokens.primarySoft : panelSubtleBg,
                              borderColor: active ? tokens.primary : tokens.border,
                            }}
                          >
                            <div className="flex items-center justify-between gap-1.5">
                              <span className="text-xs font-semibold truncate">{preset.name}</span>
                            </div>
                            <div className="flex items-center gap-1.5 mt-2">
                              <span
                                className="h-4 flex-1 rounded-md border"
                                style={{ backgroundColor: preset.primaryColor, borderColor: 'rgba(0,0,0,0.1)' }}
                              />
                              <span
                                className="h-4 flex-1 rounded-md border"
                                style={{ backgroundColor: preset.secondaryColor, borderColor: 'rgba(0,0,0,0.1)' }}
                              />
                              <span
                                className="h-4 flex-1 rounded-md border"
                                style={{ backgroundColor: preset.accentColor, borderColor: 'rgba(0,0,0,0.1)' }}
                              />
                            </div>
                            <p className="text-[10px] mt-1.5 line-clamp-2 leading-snug" style={{ color: tokens.textMuted }}>
                              {preset.tagline}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Two-column Editor + Live Preview */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                    <div className="lg:col-span-7 space-y-5">
                      {/* 3 Core Colors + Quick Harmonizer Chips */}
                      <div
                        className="p-4 rounded-xl border space-y-3.5"
                        style={{ backgroundColor: panelSubtleBg, borderColor: tokens.border }}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold">Paleta da Marca (3 cores no banco)</span>
                          <span
                            className="text-[11px] font-medium px-2 py-0.5 rounded-full dl-tabular"
                            style={{
                              backgroundColor:
                                tokens.contrast.primaryButton >= 4.5 ? tokens.successSoft : tokens.warningSoft,
                              color: tokens.contrast.primaryButton >= 4.5 ? tokens.success : tokens.warning,
                            }}
                          >
                            Contraste {tokens.contrast.primaryButton}:1 ·{' '}
                            {tokens.contrast.primaryButton >= 7
                              ? 'AAA ✓'
                              : tokens.contrast.primaryButton >= 4.5
                                ? 'AA ✓'
                                : 'Ajustar'}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          {(
                            [
                              {
                                label: 'Cor Primária',
                                hint: 'Ações principais e marca',
                                value: primaryColor,
                                onChange: (val: string) => {
                                  setPrimaryColor(val);
                                  setHasUnsavedChanges(true);
                                },
                              },
                              {
                                label: 'Cor Secundária',
                                hint: 'Superfícies suaves e apoio',
                                value: secondaryColor,
                                onChange: (val: string) => {
                                  setSecondaryColor(val);
                                  setHasUnsavedChanges(true);
                                },
                              },
                              {
                                label: 'Cor de Destaque',
                                hint: 'Badges, SLA e foco',
                                value: accentColor,
                                onChange: (val: string) => {
                                  setAccentColor(val);
                                  setHasUnsavedChanges(true);
                                },
                              },
                            ] as const
                          ).map((field) => (
                            <label
                              key={field.label}
                              className="p-3 rounded-xl border flex flex-col gap-2 cursor-pointer"
                              style={{ backgroundColor: tokens.surface, borderColor: tokens.border }}
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold">{field.label}</span>
                                <input
                                  type="color"
                                  value={field.value}
                                  onChange={(e) => field.onChange(e.target.value.toUpperCase())}
                                  className="h-6 w-7 rounded cursor-pointer border-0 bg-transparent"
                                />
                              </div>
                              <div className="text-[11px] font-mono dl-tabular" style={{ color: tokens.textMuted }}>
                                {field.value}
                              </div>
                              <span className="text-[10px]" style={{ color: tokens.textMuted }}>
                                {field.hint}
                              </span>
                            </label>
                          ))}
                        </div>

                        {/* Quick Single-Color Harmonizer Swatches */}
                        <div className="pt-2 border-t space-y-2" style={{ borderColor: tokens.border }}>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-[10px] font-medium w-20" style={{ color: tokens.textMuted }}>
                              Primária rápida:
                            </span>
                            {QUICK_PRIMARY_CHIPS.map((hex) => (
                              <button
                                key={hex}
                                type="button"
                                title={hex}
                                onClick={() => {
                                  setPrimaryColor(hex);
                                  setHasUnsavedChanges(true);
                                }}
                                className="h-5 w-5 rounded-md cursor-pointer dl-interactive"
                                style={{
                                  backgroundColor: hex,
                                  outline: primaryColor === hex ? `2px solid ${tokens.accent}` : '1px solid rgba(0,0,0,0.12)',
                                  outlineOffset: primaryColor === hex ? '1px' : '0px',
                                }}
                              />
                            ))}
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-[10px] font-medium w-20" style={{ color: tokens.textMuted }}>
                              Destaque rápido:
                            </span>
                            {QUICK_ACCENT_CHIPS.map((hex) => (
                              <button
                                key={hex}
                                type="button"
                                title={hex}
                                onClick={() => {
                                  setAccentColor(hex);
                                  setHasUnsavedChanges(true);
                                }}
                                className="h-5 w-5 rounded-md cursor-pointer dl-interactive"
                                style={{
                                  backgroundColor: hex,
                                  outline: accentColor === hex ? `2px solid ${tokens.primary}` : '1px solid rgba(0,0,0,0.12)',
                                  outlineOffset: accentColor === hex ? '1px' : '0px',
                                }}
                              />
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Brand Identity & Uploads */}
                      <div
                        className="p-4 rounded-xl border space-y-4"
                        style={{ backgroundColor: panelSubtleBg, borderColor: tokens.border }}
                      >
                        <div className="text-xs font-semibold">Identidade White-Label & Assets</div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[11px] font-medium mb-1" style={{ color: tokens.textMuted }}>
                              Nome da Marca (aba e rodapé)
                            </label>
                            <input
                              type="text"
                              value={brandName}
                              onChange={(e) => {
                                setBrandName(e.target.value);
                                setHasUnsavedChanges(true);
                              }}
                              className="w-full px-3 py-2 rounded-lg border text-xs outline-none"
                              style={{ backgroundColor: tokens.surface, borderColor: tokens.borderStrong }}
                            />
                          </div>

                          <div>
                            <label className="block text-[11px] font-medium mb-1" style={{ color: tokens.textMuted }}>
                              Salvar como novo preset
                            </label>
                            <div className="flex gap-1.5">
                              <input
                                type="text"
                                value={newPresetName}
                                onChange={(e) => setNewPresetName(e.target.value)}
                                placeholder="Ex.: Clínica Vida 2026"
                                className="flex-1 px-3 py-2 rounded-lg border text-xs outline-none"
                                style={{ backgroundColor: tokens.surface, borderColor: tokens.borderStrong }}
                              />
                              <button
                                type="button"
                                onClick={handleSaveTheme}
                                title="Criar preset"
                                className="px-2.5 rounded-lg border cursor-pointer dl-interactive"
                                style={{
                                  backgroundColor: tokens.surface,
                                  borderColor: tokens.borderStrong,
                                  color: tokens.text,
                                }}
                              >
                                <Plus className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                          {(
                            [
                              { label: 'Logo Claro', url: logoLightUrl, setter: setLogoLightUrl },
                              { label: 'Logo Escuro', url: logoDarkUrl, setter: setLogoDarkUrl },
                              { label: 'Favicon', url: faviconUrl, setter: setFaviconUrl },
                              { label: 'Capa Login', url: loginBgUrl, setter: setLoginBgUrl },
                            ] as const
                          ).map((slot) => (
                            <label
                              key={slot.label}
                              className="p-3 rounded-xl border border-dashed flex flex-col items-center justify-center text-center gap-1.5 cursor-pointer dl-interactive"
                              style={{
                                backgroundColor: tokens.surface,
                                borderColor: slot.url ? tokens.primary : tokens.borderStrong,
                              }}
                            >
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) => handleImageUpload(e, slot.setter)}
                              />
                              {slot.url ? (
                                <img src={slot.url} alt={slot.label} className="h-8 w-full object-contain rounded" />
                              ) : (
                                <Upload className="h-4 w-4" style={{ color: tokens.textMuted }} />
                              )}
                              <span className="text-[11px] font-medium">{slot.label}</span>
                              <span className="text-[10px]" style={{ color: tokens.textMuted }}>
                                {slot.url ? 'Trocar' : 'PNG / SVG'}
                              </span>
                            </label>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Right: Live Browser Tab + Login Screen Preview */}
                    <div className="lg:col-span-5 space-y-4">
                      <div
                        className="p-3.5 rounded-xl border space-y-2.5"
                        style={{ backgroundColor: panelSubtleBg, borderColor: tokens.border }}
                      >
                        <div className="text-[11px] font-semibold" style={{ color: tokens.textMuted }}>
                          Prévia da Aba do Navegador
                        </div>
                        <div
                          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-t-lg border text-xs"
                          style={{ backgroundColor: tokens.surface, borderColor: tokens.border }}
                        >
                          {faviconUrl ? (
                            <img src={faviconUrl} alt="Favicon" className="h-3.5 w-3.5 object-contain" />
                          ) : (
                            <BrandMark variant={logoMark} color={tokens.primary} accent={tokens.accent} size={14} />
                          )}
                          <span className="font-medium truncate max-w-[160px]">{brandName}</span>
                          <X className="h-3 w-3 opacity-50" />
                        </div>
                      </div>

                      <div
                        className="p-3.5 rounded-xl border space-y-3"
                        style={{ backgroundColor: panelSubtleBg, borderColor: tokens.border }}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-semibold" style={{ color: tokens.textMuted }}>
                            Prévia da Tela de Login
                          </span>
                          <div className="flex gap-1">
                            {(['editorial', 'split', 'minimal'] as LoginVisualStyle[]).map((st) => (
                              <button
                                key={st}
                                type="button"
                                onClick={() => {
                                  setLoginStyle(st);
                                  setHasUnsavedChanges(true);
                                }}
                                className="px-2 py-0.5 rounded text-[10px] font-medium capitalize cursor-pointer dl-interactive"
                                style={{
                                  backgroundColor: loginStyle === st ? tokens.primary : 'transparent',
                                  color: loginStyle === st ? tokens.primaryFg : tokens.textMuted,
                                }}
                              >
                                {st}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div
                          className="h-52 rounded-xl border overflow-hidden flex dl-morph"
                          style={{ backgroundColor: tokens.canvas, borderColor: tokens.border }}
                        >
                          {loginStyle !== 'minimal' && (
                            <div
                              className="w-2/5 p-4 flex flex-col justify-between relative overflow-hidden"
                              style={{
                                backgroundColor: tokens.primary,
                                color: tokens.primaryFg,
                                backgroundImage: loginBgUrl ? `url(${loginBgUrl})` : undefined,
                                backgroundSize: 'cover',
                                backgroundPosition: 'center',
                              }}
                            >
                              {loginBgUrl && <div className="absolute inset-0 bg-black/45" />}
                              <div className="relative z-10 text-[10px] font-semibold uppercase tracking-widest opacity-80">
                                {brandName}
                              </div>
                              <div className="relative z-10">
                                <div className="text-xs font-semibold leading-snug">
                                  Atendimento calmo, claro e no ritmo da sua equipe.
                                </div>
                                <div
                                  className="h-1 w-8 rounded-full mt-2"
                                  style={{ backgroundColor: tokens.accent }}
                                />
                              </div>
                            </div>
                          )}

                          <div
                            className="flex-1 p-5 flex flex-col justify-center gap-2.5"
                            style={{ backgroundColor: tokens.surface }}
                          >
                            <BrandMark
                              variant={logoMark}
                              color={tokens.primary}
                              accent={tokens.accent}
                              customUrl={activeLogoUrl}
                              size={20}
                            />
                            <div className="text-xs font-semibold">Entrar em {brandName}</div>
                            <div
                              className="h-6 rounded-md border px-2 flex items-center text-[10px]"
                              style={{ borderColor: tokens.border, color: tokens.textMuted }}
                            >
                              camila@empresa.com.br
                            </div>
                            <div
                              className="h-6 rounded-md border px-2 flex items-center text-[10px]"
                              style={{ borderColor: tokens.border, color: tokens.textMuted }}
                            >
                              ••••••••••
                            </div>
                            <div
                              className="h-7 rounded-md flex items-center justify-center text-[11px] font-semibold mt-1"
                              style={{ backgroundColor: tokens.primary, color: tokens.primaryFg }}
                            >
                              Acessar workspace
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* ─── MOBILE BOTTOM NAVIGATION BAR ─── */}
          {viewport === 'mobile' && (
            <div
              className={`flex-shrink-0 flex items-center justify-around py-2.5 border-t ${glassClass}`}
              style={{ backgroundColor: panelBg, borderColor: tokens.border }}
            >
              {(
                [
                  { id: 'dashboard', label: 'Início', icon: LayoutDashboard },
                  { id: 'conversations', label: 'Chat', icon: MessageSquare },
                  { id: 'pipelines', label: 'Funil', icon: Kanban },
                  { id: 'contacts', label: 'Contatos', icon: Users },
                  { id: 'appearance', label: 'Tema', icon: Palette },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const active = activeModule === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveModule(tab.id)}
                    className="flex flex-col items-center gap-1 text-[10px] font-medium cursor-pointer"
                    style={{ color: active ? tokens.primary : tokens.textMuted }}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* ─── COMMAND PALETTE MODAL (⌘K) ─── */}
      {commandOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center pt-[14vh] px-4"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.36)' }}
          onClick={() => setCommandOpen(false)}
        >
          <div
            className={`w-full max-w-md rounded-2xl border overflow-hidden shadow-xl dl-animate-modal ${glassClass}`}
            style={{
              backgroundColor: isTranslucent ? tokens.surfaceGlassStrong : tokens.surface,
              borderColor: tokens.borderStrong,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2.5 px-4 py-3 border-b" style={{ borderColor: tokens.border }}>
              <Search className="h-4 w-4" style={{ color: tokens.textMuted }} />
              <input
                type="text"
                autoFocus
                value={commandQuery}
                onChange={(e) => setCommandQuery(e.target.value)}
                placeholder="Ir para tela ou aplicar preset de tema…"
                className="flex-1 text-sm outline-none bg-transparent"
              />
              <button
                type="button"
                onClick={() => setCommandOpen(false)}
                className="text-xs px-1.5 py-0.5 rounded border cursor-pointer"
                style={{ borderColor: tokens.border, color: tokens.textMuted }}
              >
                ESC
              </button>
            </div>
            <div className="max-h-72 overflow-y-auto p-2 space-y-0.5">
              {commandActions.map((act) => (
                <button
                  key={act.label}
                  type="button"
                  onClick={() => {
                    act.action();
                    setCommandOpen(false);
                    setCommandQuery('');
                  }}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs text-left cursor-pointer dl-interactive"
                  style={{ color: tokens.text }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = tokens.primarySoft;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                >
                  <span>{act.label}</span>
                  <span className="text-[10px] font-mono" style={{ color: tokens.textMuted }}>
                    {act.hint}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
