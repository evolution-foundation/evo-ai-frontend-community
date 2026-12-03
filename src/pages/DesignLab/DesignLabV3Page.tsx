import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeftRight,
  ArrowRight,
  BarChart3,
  Bot,
  Building2,
  Check,
  ChevronDown,
  ChevronRight,
  Clock,
  GitBranch,
  Kanban,
  LayoutDashboard,
  Lock,
  Mail,
  Megaphone,
  MessageSquare,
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
  Sparkles,
  Sun,
  Tag,
  Upload,
  Users,
} from 'lucide-react';
import {
  computeThemeTokens,
  DEFAULT_THEME_PRESETS,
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
import {
  AnimatedCounter,
  AvatarGroupComb,
  SlidingTabs,
  SpotlightGlassCard,
  SpringToggle,
  SuccessCheckIcon,
  type TeamMemberAvatar,
} from './v3Primitives';
import './transitions-tokens.css';

type V3Module =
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

type ConvFilter = 'all' | 'unread' | 'sla';
type SaveBtnState = 'idle' | 'saving' | 'saved';

const QUICK_TASKS = [
  { id: 't1', label: 'Confirmar logo claro e escuro da Clínica Vida', done: true },
  { id: 't2', label: 'Validar número oficial WhatsApp Cloud API', done: false },
  { id: 't3', label: 'Enviar link de onboarding de terça 10h', done: false },
];

const WEEKLY_DATA = [
  { day: 'Seg', count: 48 },
  { day: 'Ter', count: 64 },
  { day: 'Qua', count: 59 },
  { day: 'Qui', count: 82 },
  { day: 'Sex', count: 74 },
  { day: 'Sáb', count: 31 },
  { day: 'Hoje', count: 58 },
];

function formatBRL(value: number): string {
  return Math.round(value).toLocaleString('pt-BR', {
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

export default function DesignLabV3Page() {
  // Locked approved base: 04 · Vidro Arquitetônico — Aérea (0.58)
  const [glassOpacity, setGlassOpacity] = useState<number>(0.58);
  const [mode, setMode] = useState<ThemeMode>('light');
  const [spotlightEnabled, setSpotlightEnabled] = useState<boolean>(true);
  const [activeModule, setActiveModule] = useState<V3Module>('conversations');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [settingsExpanded, setSettingsExpanded] = useState(true);
  const [contextOpen, setContextOpen] = useState(true);

  // White-label theme state (`ui_themes`)
  const [presets, setPresets] = useState<UiThemePreset[]>(DEFAULT_THEME_PRESETS);
  const [activePresetId, setActivePresetId] = useState<string>(DEFAULT_THEME_PRESETS[0].id);
  const [brandName, setBrandName] = useState<string>(DEFAULT_THEME_PRESETS[0].brandName);
  const [primaryColor, setPrimaryColor] = useState<string>(DEFAULT_THEME_PRESETS[0].primaryColor);
  const [primaryHexInput, setPrimaryHexInput] = useState<string>(DEFAULT_THEME_PRESETS[0].primaryColor);
  const [hexShakeError, setHexShakeError] = useState(false);
  const [secondaryColor, setSecondaryColor] = useState<string>(DEFAULT_THEME_PRESETS[0].secondaryColor);
  const [accentColor, setAccentColor] = useState<string>(DEFAULT_THEME_PRESETS[0].accentColor);
  const [loginStyle, setLoginStyle] = useState<LoginVisualStyle>(DEFAULT_THEME_PRESETS[0].loginStyle);
  const [logoMark, setLogoMark] = useState<LogoMarkVariant>(DEFAULT_THEME_PRESETS[0].logoMark);
  const [logoLightUrl, setLogoLightUrl] = useState<string | null>(null);
  const [logoDarkUrl, setLogoDarkUrl] = useState<string | null>(null);
  const [faviconUrl, setFaviconUrl] = useState<string | null>(null);
  const [loginBgUrl, setLoginBgUrl] = useState<string | null>(null);
  const [saveState, setSaveState] = useState<SaveBtnState>('idle');
  const [newPresetName, setNewPresetName] = useState('');

  // CRM interactive states
  const [conversations, setConversations] = useState<MockConversation[]>(INITIAL_CONVERSATIONS);
  const [selectedConvId, setSelectedConvId] = useState<string>(INITIAL_CONVERSATIONS[0].id);
  const [convFilter, setConvFilter] = useState<ConvFilter>('all');
  const [convSearch, setConvSearch] = useState('');
  const [composerMode, setComposerMode] = useState<'reply' | 'note'>('reply');
  const [draftText, setDraftText] = useState('');
  const [aiThinking, setAiThinking] = useState(false);
  const [tasks, setTasks] = useState(QUICK_TASKS);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [deals, setDeals] = useState<MockDeal[]>(INITIAL_DEALS);
  const [bonusDealsCount, setBonusDealsCount] = useState(0);
  const [agents, setAgents] = useState<MockAgent[]>(INITIAL_AGENTS);
  const [journeys, setJourneys] = useState<MockJourney[]>(INITIAL_JOURNEYS);

  const tokens = useMemo(
    () => computeThemeTokens(primaryColor, secondaryColor, accentColor, mode, glassOpacity),
    [primaryColor, secondaryColor, accentColor, mode, glassOpacity],
  );

  const selectedConv = useMemo(
    () => conversations.find((c) => c.id === selectedConvId) ?? conversations[0],
    [conversations, selectedConvId],
  );

  const filteredConversations = useMemo(() => {
    return conversations.filter((c) => {
      if (convFilter === 'unread' && c.unread === 0) return false;
      if (convFilter === 'sla' && !c.agingMinutes) return false;
      if (convSearch.trim()) {
        const q = convSearch.toLowerCase();
        return (
          c.contactName.toLowerCase().includes(q) ||
          c.company.toLowerCase().includes(q) ||
          c.lastPreview.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [conversations, convFilter, convSearch]);

  useEffect(() => {
    const prev = document.title;
    document.title = `${brandName} · Vidro Aéreo + Motion Lab`;
    return () => {
      document.title = prev;
    };
  }, [brandName]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [selectedConv?.messages.length, aiThinking]);

  const applyPreset = (preset: UiThemePreset) => {
    setActivePresetId(preset.id);
    setBrandName(preset.brandName);
    setPrimaryColor(preset.primaryColor);
    setPrimaryHexInput(preset.primaryColor);
    setSecondaryColor(preset.secondaryColor);
    setAccentColor(preset.accentColor);
    setLoginStyle(preset.loginStyle);
    setLogoMark(preset.logoMark);
    setSaveState('idle');
  };

  const handlePrimaryHexCommit = () => {
    const valid = /^#[0-9A-Fa-f]{6}$/.test(primaryHexInput.trim());
    if (!valid) {
      // Trigger transitions.dev #12 Error State Shake
      setHexShakeError(false);
      requestAnimationFrame(() => setHexShakeError(true));
      window.setTimeout(() => {
        setHexShakeError(false);
        setPrimaryHexInput(primaryColor);
      }, 1500);
      return;
    }
    const clean = primaryHexInput.trim().toUpperCase();
    setPrimaryColor(clean);
    setPrimaryHexInput(clean);
  };

  const triggerSaveTheme = () => {
    if (saveState === 'saving') return;
    setSaveState('saving');
    window.setTimeout(() => {
      const targetName = newPresetName.trim();
      if (targetName) {
        const created: UiThemePreset = {
          id: `custom-${Date.now()}`,
          name: targetName,
          tagline: 'Salvo na tabela dedicada ui_themes.',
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
      }
      setSaveState('saved');
      window.setTimeout(() => setSaveState('idle'), 2600);
    }, 650);
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    const content = draftText.trim();
    if (!content || !selectedConv) return;
    const now = new Date();
    const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const currentId = selectedConv.id;
    const currentContact = selectedConv.contactName;

    setConversations((prev) =>
      prev.map((c) =>
        c.id === currentId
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
      setAiThinking(true);
      window.setTimeout(() => {
        setAiThinking(false);
        const replyTime = `${String(new Date().getHours()).padStart(2, '0')}:${String(
          new Date().getMinutes(),
        ).padStart(2, '0')}`;
        setConversations((prev) =>
          prev.map((c) =>
            c.id === currentId
              ? {
                  ...c,
                  lastPreview: 'Excelente, ficou super fluido e claro. Podemos seguir!',
                  time: replyTime,
                  messages: [
                    ...c.messages,
                    {
                      id: `reply-${Date.now()}`,
                      sender: 'client',
                      author: currentContact,
                      text: 'Excelente, ficou super fluido e claro. Podemos seguir!',
                      time: replyTime,
                    },
                  ],
                }
              : c,
          ),
        );
      }, 1500);
    }
  };

  const handleAdvanceDeal = (dealId: string) => {
    const order: MockDeal['stageId'][] = ['lead', 'qualificacao', 'proposta', 'fechamento'];
    setDeals((prev) =>
      prev.map((d) => {
        if (d.id !== dealId) return d;
        const nextStage = order[(order.indexOf(d.stageId) + 1) % order.length];
        return { ...d, stageId: nextStage, updatedAt: 'Agora' };
      }),
    );
  };

  const handleSimulateNewSale = () => {
    setBonusDealsCount((c) => c + 1);
    setDeals((prev) => [
      {
        id: `d-live-${Date.now()}`,
        title: `Novo Cliente White-Label #${bonusDealsCount + 1}`,
        company: 'Clínica Horizonte',
        contact: 'Patrícia Alves',
        value: 4200,
        stageId: 'proposta',
        updatedAt: 'Agora',
        channel: 'WhatsApp',
        priority: 'vip',
      },
      ...prev,
    ]);
  };

  const handleImageUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    setter: (url: string | null) => void,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setter(URL.createObjectURL(file));
  };

  const activeLogoUrl = mode === 'dark' ? logoDarkUrl || logoLightUrl : logoLightUrl;
  const totalUnread = conversations.reduce((s, c) => s + c.unread, 0);
  const totalPipelineValue = deals.reduce((s, d) => s + d.value, 0);

  const onlineTeam: TeamMemberAvatar[] = [
    { id: 'u1', name: 'Camila Rocha', initials: 'CR', role: 'Atendimento', tint: tokens.primary, fg: tokens.primaryFg },
    { id: 'u2', name: 'Thiago Silva', initials: 'TS', role: 'Admin', tint: tokens.accent, fg: tokens.accentFg },
    { id: 'u3', name: 'Lia (IA)', initials: 'IA', role: 'Triagem', tint: tokens.secondary, fg: tokens.secondaryFg },
    { id: 'u4', name: 'Diego Lima', initials: 'DL', role: 'Vendas', tint: tokens.primary, fg: tokens.primaryFg },
  ];

  const glassSurface = tokens.surfaceGlass;
  const glassStrong = tokens.surfaceGlassStrong;
  const glassClass = mode === 'dark' ? 'v3-glass-dark' : 'v3-glass-light';
  const spotlightTint = mode === 'dark' ? tokens.accent : tokens.primary;

  const navGroups: Array<{
    section: string;
    items: Array<{
      id: V3Module;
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
        { id: 'agents', label: 'Agentes IA', icon: Bot, badge: agents.filter((a) => a.active).length },
        { id: 'journeys', label: 'Jornadas', icon: GitBranch },
        { id: 'campaigns', label: 'Campanhas', icon: Megaphone },
      ],
    },
    {
      section: 'Canais',
      items: [{ id: 'channels', label: 'Canais', icon: Plug, badge: INITIAL_CHANNELS.length }],
    },
  ];

  return (
    <div
      data-design-lab-v3="true"
      className="h-dvh w-full flex flex-col overflow-hidden v3-morph"
      style={{
        background: tokens.ambientBackdrop,
        color: tokens.text,
      }}
    >
      {/* ─── TOP CONTROL STRIP (Vidro Aéreo + Presets + Comparação) ─── */}
      <div
        className={`flex-shrink-0 flex flex-wrap items-center justify-between gap-2 px-4 py-2 border-b v3-morph ${glassClass}`}
        style={{ backgroundColor: glassStrong, borderColor: tokens.glassBorder }}
      >
        <div className="flex flex-wrap items-center gap-2.5">
          <span
            className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full"
            style={{ backgroundColor: tokens.primarySoft, color: tokens.primarySoftText }}
          >
            <Sparkles className="h-3.5 w-3.5" />
            V3 · Vidro Aéreo + Motion Craft
          </span>

          <SlidingTabs
            items={[
              { id: '0.58', label: 'Aérea 58%' },
              { id: '0.72', label: 'Equilibrada 72%' },
              { id: '0.86', label: 'Sutil 86%' },
            ]}
            value={String(glassOpacity)}
            onChange={(v) => setGlassOpacity(Number(v))}
            barBg={tokens.canvas}
            pillBg={tokens.surface}
            activeText={tokens.text}
            mutedText={tokens.textMuted}
            borderColor={tokens.border}
          />

          <span className="hidden xl:inline text-[11px]" style={{ color: tokens.textMuted }}>
            transitions.dev + react-bits Spotlight + taste-skill quiet motion
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* 10 White-Label Presets */}
          <div className="hidden lg:flex items-center gap-1 mr-1">
            {presets.slice(0, 10).map((preset) => {
              const active = activePresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  title={preset.name}
                  onClick={() => applyPreset(preset)}
                  className="h-5 w-5 rounded-full flex items-center justify-center cursor-pointer v3-btn"
                  style={{
                    backgroundColor: preset.primaryColor,
                    outline: active ? `2px solid ${tokens.accent}` : '1px solid rgba(0,0,0,0.14)',
                    outlineOffset: active ? '2px' : '0px',
                  }}
                >
                  <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: preset.accentColor }} />
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setMode((m) => (m === 'light' ? 'dark' : 'light'))}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-medium cursor-pointer v3-btn"
            style={{ backgroundColor: tokens.surface, borderColor: tokens.border, color: tokens.text }}
          >
            {mode === 'light' ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
            {mode === 'light' ? 'Escuro' : 'Claro'}
          </button>

          <Link
            to="/design-lab"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-xs font-medium v3-btn"
            style={{ borderColor: tokens.border, color: tokens.textMuted }}
          >
            <ArrowLeftRight className="h-3 w-3" />
            V1
          </Link>
          <Link
            to="/design-lab-v2"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-xs font-medium v3-btn"
            style={{ borderColor: tokens.border, color: tokens.textMuted }}
          >
            V2
          </Link>
        </div>
      </div>

      {/* ─── AIRY MODULAR GLASS WORKSPACE (14px structural gutters) ─── */}
      <div className="flex-1 min-h-0 flex p-3.5 gap-3.5 overflow-hidden">
        {/* SIDEBAR — Airy Frosted Glass Panel */}
        <nav
          className={`flex-shrink-0 flex flex-col justify-between rounded-2xl overflow-hidden v3-morph ${glassClass}`}
          style={{
            width: sidebarCollapsed ? '68px' : '242px',
            backgroundColor: glassSurface,
            border: `1px solid ${tokens.glassBorder}`,
          }}
        >
          {/* Brand Header */}
          <div
            className="flex-shrink-0 flex items-center justify-between px-3.5 py-3.5 border-b"
            style={{ borderColor: tokens.border }}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex-shrink-0">
                <BrandMark
                  variant={logoMark}
                  color={tokens.primary}
                  accent={tokens.accent}
                  customUrl={activeLogoUrl}
                  size={26}
                />
              </div>
              {!sidebarCollapsed && !activeLogoUrl && (
                <div className="min-w-0">
                  <div className="text-sm font-semibold tracking-tight truncate">{brandName}</div>
                  <div className="text-[10px]" style={{ color: tokens.textMuted }}>
                    Vidro Arquitetônico Aéreo
                  </div>
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => setSidebarCollapsed((c) => !c)}
              className="p-1.5 rounded-lg cursor-pointer v3-btn"
              style={{ color: tokens.textMuted }}
              title={sidebarCollapsed ? 'Expandir' : 'Recolher'}
            >
              {sidebarCollapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
            </button>
          </div>

          {/* Grouped Sidebar Nav */}
          <div className="flex-1 overflow-y-auto px-2.5 py-3 space-y-4">
            {navGroups.map((group) => (
              <div key={group.section}>
                {!sidebarCollapsed && (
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
                        title={sidebarCollapsed ? item.label : undefined}
                        className="relative w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-[13px] font-medium cursor-pointer v3-btn"
                        style={{
                          justifyContent: sidebarCollapsed ? 'center' : 'flex-start',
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
                        {!sidebarCollapsed && <span className="flex-1 text-left truncate">{item.label}</span>}
                        {!sidebarCollapsed && item.badge !== undefined && item.badge > 0 && (
                          <span
                            key={`${item.id}-${item.badge}`}
                            className="text-[10px] font-semibold px-1.5 py-0.5 rounded-md v3-tabular v3-badge-pop"
                            style={{
                              backgroundColor: item.badgeAccent ? tokens.accent : tokens.surface,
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

            {/* Configurações Accordion */}
            <div>
              {!sidebarCollapsed && (
                <div
                  className="px-2.5 mb-1.5 text-[10px] font-semibold uppercase tracking-wider"
                  style={{ color: tokens.textMuted, opacity: 0.78 }}
                >
                  Sistema
                </div>
              )}
              <button
                type="button"
                onClick={() =>
                  sidebarCollapsed ? setActiveModule('appearance') : setSettingsExpanded((e) => !e)
                }
                className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-[13px] font-medium cursor-pointer v3-btn"
                style={{
                  justifyContent: sidebarCollapsed ? 'center' : 'flex-start',
                  color:
                    activeModule === 'appearance' || activeModule === 'team' || activeModule === 'labels'
                      ? tokens.primarySoftText
                      : tokens.textMuted,
                }}
              >
                <Settings className="h-[17px] w-[17px] flex-shrink-0" />
                {!sidebarCollapsed && (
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

              {!sidebarCollapsed && settingsExpanded && (
                <div
                  className="mt-1 ml-4 pl-2.5 border-l space-y-0.5 v3-page-in"
                  style={{ borderColor: tokens.border }}
                >
                  {(
                    [
                      { id: 'appearance', label: 'Aparência & Marca', icon: Palette },
                      { id: 'team', label: 'Equipe & Papéis', icon: ShieldCheck },
                      { id: 'labels', label: 'Etiquetas', icon: Tag },
                    ] as const
                  ).map((sub) => {
                    const SubIcon = sub.icon;
                    const active = activeModule === sub.id;
                    return (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() => setActiveModule(sub.id)}
                        className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer v3-btn"
                        style={{
                          backgroundColor: active ? tokens.primarySoft : 'transparent',
                          color: active ? tokens.primarySoftText : tokens.textMuted,
                        }}
                      >
                        <SubIcon className="h-3.5 w-3.5 flex-shrink-0" />
                        <span className="flex-1 text-left truncate">{sub.label}</span>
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
            {!sidebarCollapsed && (
              <div className="min-w-0 flex-1">
                <div className="text-xs font-medium truncate">Camila Rocha</div>
                <div className="text-[10px] flex items-center gap-1.5" style={{ color: tokens.textMuted }}>
                  <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: tokens.success }} />
                  Online · {brandName}
                </div>
              </div>
            )}
          </div>
        </nav>

        {/* ─── MAIN WORKSPACE CONTENT ─── */}
        <div className="flex-1 min-w-0 min-h-0 flex flex-col overflow-hidden">
          {/* ════════════════════════════════════════════════════════════════════
              1. CONVERSAS (SlidingTabs + Stagger + Shimmer AI + AvatarComb + Checkboxes)
             ════════════════════════════════════════════════════════════════════ */}
          {activeModule === 'conversations' && (
            <div key="v3-conv" className="flex-1 min-h-0 flex gap-3.5 overflow-hidden v3-page-in">
              {/* Conversation List */}
              <section
                className={`w-[314px] flex-shrink-0 flex flex-col min-h-0 rounded-2xl overflow-hidden v3-morph ${glassClass}`}
                style={{ backgroundColor: glassSurface, border: `1px solid ${tokens.glassBorder}` }}
              >
                <div className="p-3.5 border-b space-y-2.5" style={{ borderColor: tokens.border }}>
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-semibold tracking-tight">Conversas</h2>
                    <span
                      className="text-[11px] font-medium px-2 py-0.5 rounded-full v3-tabular"
                      style={{ backgroundColor: tokens.secondary, color: tokens.secondaryFg }}
                    >
                      {filteredConversations.length} ativas
                    </span>
                  </div>

                  <div
                    className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl border"
                    style={{ backgroundColor: glassStrong, borderColor: tokens.border }}
                  >
                    <Search className="h-3.5 w-3.5" style={{ color: tokens.textMuted }} />
                    <input
                      type="search"
                      value={convSearch}
                      onChange={(e) => setConvSearch(e.target.value)}
                      placeholder="Filtrar por nome ou empresa…"
                      className="w-full text-xs outline-none bg-transparent"
                    />
                  </div>

                  {/* transitions.dev #16 — Real Sliding Tabs */}
                  <SlidingTabs
                    items={[
                      { id: 'all', label: 'Todas', count: conversations.length },
                      { id: 'unread', label: 'Não lidas', count: conversations.filter((c) => c.unread > 0).length },
                      { id: 'sla', label: 'SLA', count: conversations.filter((c) => Boolean(c.agingMinutes)).length },
                    ]}
                    value={convFilter}
                    onChange={setConvFilter}
                    barBg={tokens.canvas}
                    pillBg={tokens.surface}
                    activeText={tokens.text}
                    mutedText={tokens.textMuted}
                    borderColor={tokens.border}
                  />
                </div>

                {/* Staggered List */}
                <div className="flex-1 overflow-y-auto p-2 space-y-1.5">
                  {filteredConversations.map((conv, idx) => {
                    const active = conv.id === selectedConv?.id;
                    return (
                      <button
                        key={conv.id}
                        type="button"
                        onClick={() => {
                          setSelectedConvId(conv.id);
                          setConversations((prev) =>
                            prev.map((c) => (c.id === conv.id ? { ...c, unread: 0 } : c)),
                          );
                        }}
                        className="w-full text-left p-3 rounded-xl border cursor-pointer v3-btn v3-stagger-item"
                        style={{
                          animationDelay: `${idx * 40}ms`,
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
                          <span className="text-[11px] flex-shrink-0 v3-tabular" style={{ color: tokens.textMuted }}>
                            {conv.time}
                          </span>
                        </div>

                        <p className="text-xs mt-1.5 line-clamp-2 leading-relaxed" style={{ color: tokens.textMuted }}>
                          {conv.lastPreview}
                        </p>

                        <div className="flex items-center justify-between mt-2">
                          <div className="flex items-center gap-1.5">
                            <span
                              className="text-[10px] font-medium px-1.5 py-0.5 rounded border"
                              style={{ backgroundColor: glassStrong, borderColor: tokens.border, color: tokens.textMuted }}
                            >
                              {conv.channel}
                            </span>
                            {conv.agingMinutes && (
                              <span
                                className="inline-flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded v3-tabular"
                                style={{ backgroundColor: tokens.warningSoft, color: tokens.warning }}
                              >
                                <Clock className="h-2.5 w-2.5" />
                                {conv.agingMinutes}m
                              </span>
                            )}
                          </div>
                          {conv.unread > 0 && (
                            <span
                              className="h-5 min-w-5 px-1.5 rounded-full inline-flex items-center justify-center text-[10px] font-semibold v3-tabular v3-badge-pop"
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

              {/* Active Thread */}
              {selectedConv && (
                <section
                  className={`flex-1 min-w-0 flex flex-col min-h-0 rounded-2xl overflow-hidden v3-morph ${glassClass}`}
                  style={{ backgroundColor: glassSurface, border: `1px solid ${tokens.glassBorder}` }}
                >
                  {/* Header with transitions.dev #11 AvatarGroupComb */}
                  <div
                    className="flex-shrink-0 px-5 py-3.5 border-b flex items-center justify-between gap-3"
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

                    <div className="flex items-center gap-3">
                      <div className="hidden md:block">
                        <AvatarGroupComb members={onlineTeam} ringColor={tokens.surface} />
                      </div>
                      <button
                        type="button"
                        onClick={() => setContextOpen((o) => !o)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-medium cursor-pointer v3-btn"
                        style={{ backgroundColor: glassStrong, borderColor: tokens.border, color: tokens.textMuted }}
                      >
                        {contextOpen ? <PanelRightClose className="h-3.5 w-3.5" /> : <PanelRightOpen className="h-3.5 w-3.5" />}
                        <span>Contexto</span>
                      </button>
                    </div>
                  </div>

                  {/* Messages */}
                  <div key={selectedConv.id} className="flex-1 overflow-y-auto px-5 py-5 space-y-3 v3-page-in">
                    {selectedConv.messages.map((msg, idx) => {
                      const isAgent = msg.sender === 'agent';
                      const isNote = msg.sender === 'note';
                      return (
                        <div
                          key={msg.id}
                          className={`flex v3-stagger-item ${isAgent ? 'justify-end' : 'justify-start'}`}
                          style={{ animationDelay: `${Math.min(idx * 35, 180)}ms` }}
                        >
                          <div
                            className="max-w-[76%] rounded-2xl px-4 py-2.5 border"
                            style={{
                              backgroundColor: isNote
                                ? tokens.warningSoft
                                : isAgent
                                  ? tokens.primary
                                  : glassStrong,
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
                                Nota interna
                              </div>
                            )}
                            <p className="text-[13.5px] leading-relaxed">{msg.text}</p>
                            <div className="text-[10px] mt-1.5 text-right v3-tabular" style={{ opacity: isAgent ? 0.78 : 0.6 }}>
                              {msg.time}
                            </div>
                          </div>
                        </div>
                      );
                    })}

                    {/* transitions.dev #15 Shimmer AI Thinking State */}
                    {aiThinking && (
                      <div className="flex justify-start v3-stagger-item">
                        <div
                          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl border"
                          style={{ backgroundColor: glassStrong, borderColor: tokens.border }}
                        >
                          <Bot className="h-3.5 w-3.5" style={{ color: tokens.accent }} />
                          <span
                            className="text-xs font-medium v3-shimmer-text"
                            style={{
                              backgroundImage: `linear-gradient(90deg, ${tokens.textMuted} 25%, ${tokens.text} 50%, ${tokens.textMuted} 75%)`,
                            }}
                          >
                            Cliente digitando resposta…
                          </span>
                        </div>
                      </div>
                    )}
                    <div ref={messagesEndRef} />
                  </div>

                  {/* Composer with SlidingTabs */}
                  <form onSubmit={handleSendMessage} className="flex-shrink-0 p-3.5 border-t" style={{ borderColor: tokens.border }}>
                    <div
                      className="rounded-xl border p-2.5 v3-morph"
                      style={{
                        backgroundColor: composerMode === 'note' ? tokens.warningSoft : glassStrong,
                        borderColor: composerMode === 'note' ? tokens.warning : tokens.borderStrong,
                      }}
                    >
                      <div className="mb-2">
                        <SlidingTabs
                          items={[
                            { id: 'reply', label: 'Responder cliente' },
                            { id: 'note', label: 'Nota interna' },
                          ]}
                          value={composerMode}
                          onChange={setComposerMode}
                          barBg={tokens.canvas}
                          pillBg={tokens.surface}
                          activeText={composerMode === 'note' ? tokens.warning : tokens.text}
                          mutedText={tokens.textMuted}
                          borderColor={tokens.border}
                        />
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={draftText}
                          onChange={(e) => setDraftText(e.target.value)}
                          placeholder={
                            composerMode === 'note'
                              ? 'Nota privada da equipe…'
                              : `Responder ${selectedConv.contactName} (teste o shimmer ao enviar!)…`
                          }
                          className="flex-1 text-sm py-1.5 outline-none bg-transparent"
                        />
                        <button
                          type="submit"
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer v3-btn"
                          style={{
                            backgroundColor: composerMode === 'note' ? tokens.warning : tokens.primary,
                            color: composerMode === 'note' ? '#FFFFFF' : tokens.primaryFg,
                          }}
                        >
                          <Send className="h-3.5 w-3.5" />
                          Enviar
                        </button>
                      </div>
                    </div>
                  </form>
                </section>
              )}

              {/* Context Drawer with transitions.dev #25 Stroke-Drawn Checkboxes */}
              {contextOpen && selectedConv && (
                <aside
                  className={`w-[272px] flex-shrink-0 rounded-2xl p-4 overflow-y-auto space-y-4 v3-page-in ${glassClass}`}
                  style={{ backgroundColor: glassSurface, border: `1px solid ${tokens.glassBorder}` }}
                >
                  <div>
                    <div className="text-[10px] font-semibold uppercase tracking-wider mb-3" style={{ color: tokens.textMuted }}>
                      Contexto do Contato
                    </div>
                    <div className="space-y-2 text-xs">
                      <div className="flex items-center gap-2">
                        <Building2 className="h-3.5 w-3.5" style={{ color: tokens.textMuted }} />
                        <span>{selectedConv.company}</span>
                      </div>
                      <div className="flex items-center gap-2 v3-tabular" style={{ color: tokens.textMuted }}>
                        <Phone className="h-3.5 w-3.5" />
                        <span>{selectedConv.phone}</span>
                      </div>
                      <div className="flex items-center gap-2" style={{ color: tokens.textMuted }}>
                        <Mail className="h-3.5 w-3.5" />
                        <span className="truncate">{selectedConv.email}</span>
                      </div>
                    </div>
                  </div>

                  {/* Checklist using transitions.dev #25 stroke-drawn checkboxes */}
                  <div className="pt-3 border-t space-y-2" style={{ borderColor: tokens.border }}>
                    <div className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: tokens.textMuted }}>
                      Checklist do atendimento
                    </div>
                    {tasks.map((task) => (
                      <button
                        key={task.id}
                        type="button"
                        onClick={() =>
                          setTasks((prev) =>
                            prev.map((t) => (t.id === task.id ? { ...t, done: !t.done } : t)),
                          )
                        }
                        className={`w-full flex items-start gap-2.5 p-2 rounded-xl border text-left cursor-pointer v3-btn ${
                          task.done ? 'v3-checkbox-checked' : ''
                        }`}
                        style={{ backgroundColor: glassStrong, borderColor: tokens.border }}
                      >
                        <span
                          className="mt-0.5 h-4 w-4 rounded flex items-center justify-center flex-shrink-0 v3-morph"
                          style={{
                            backgroundColor: task.done ? tokens.primary : 'transparent',
                            border: `1.5px solid ${task.done ? tokens.primary : tokens.borderStrong}`,
                          }}
                        >
                          <svg width="11" height="11" viewBox="0 0 14 14" fill="none">
                            <path
                              className="v3-checkbox-path"
                              d="M2.5 7.4L5.6 10.5L11.5 3.8"
                              stroke={tokens.primaryFg}
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </span>
                        <span
                          className="text-xs leading-snug"
                          style={{
                            textDecoration: task.done ? 'line-through' : 'none',
                            color: task.done ? tokens.textMuted : tokens.text,
                          }}
                        >
                          {task.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </aside>
              )}
            </div>
          )}

          {/* ════════════════════════════════════════════════════════════════════
              2. DASHBOARD (react-bits SpotlightGlassCard + AnimatedCounter)
             ════════════════════════════════════════════════════════════════════ */}
          {activeModule === 'dashboard' && (
            <div key="v3-dash" className="flex-1 min-h-0 overflow-y-auto space-y-4 v3-page-in">
              <SpotlightGlassCard
                surfaceColor={glassSurface}
                borderColor={tokens.glassBorder}
                spotlightColor={spotlightTint}
                mode={mode}
                enabled={spotlightEnabled}
                className="p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-semibold tracking-tight">Dashboard Operacional</h2>
                    <p className="text-xs mt-0.5" style={{ color: tokens.textMuted }}>
                      Passe o mouse pelos cards de vidro para sentir a borda especular do{' '}
                      <code className="font-mono">react-bits SpotlightCard</code> adaptada ao Vidro Aéreo.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleSimulateNewSale}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer v3-btn"
                    style={{ backgroundColor: tokens.primary, color: tokens.primaryFg }}
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Simular +R$ 4.200 no funil
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 mt-5">
                  {[
                    { label: 'Receita no funil', num: totalPipelineValue, fmt: formatBRL, sub: `${deals.length} negócios ativos` },
                    { label: 'Conversas ativas', num: 24 + bonusDealsCount, fmt: (n: number) => String(Math.round(n)), sub: '+12% hoje' },
                    { label: 'Resolução IA (%)', num: 84, fmt: (n: number) => `${Math.round(n)}%`, sub: 'Lia + Mateus ativos' },
                    { label: 'Tempo médio 1ª resp.', num: 134, fmt: (n: number) => `${Math.floor(n / 60)}m ${Math.round(n % 60)}s`, sub: 'Dentro do SLA' },
                  ].map((kpi, idx) => (
                    <SpotlightGlassCard
                      key={kpi.label}
                      surfaceColor={glassStrong}
                      borderColor={tokens.glassBorder}
                      spotlightColor={spotlightTint}
                      mode={mode}
                      enabled={spotlightEnabled}
                      interactiveLift
                      radius={14}
                      className="p-4 v3-stagger-item"
                      style={{ animationDelay: `${idx * 45}ms` }}
                    >
                      <div className="text-[11px] font-medium" style={{ color: tokens.textMuted }}>
                        {kpi.label}
                      </div>
                      <div className="text-2xl font-semibold tracking-tight mt-1.5">
                        <AnimatedCounter value={kpi.num} formatter={kpi.fmt} />
                      </div>
                      <div className="text-[11px] mt-1.5 font-medium" style={{ color: tokens.accentSoftText }}>
                        {kpi.sub}
                      </div>
                    </SpotlightGlassCard>
                  ))}
                </div>
              </SpotlightGlassCard>

              <SpotlightGlassCard
                surfaceColor={glassSurface}
                borderColor={tokens.glassBorder}
                spotlightColor={spotlightTint}
                mode={mode}
                enabled={spotlightEnabled}
                className="p-5"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <BarChart3 className="h-4 w-4" style={{ color: tokens.primary }} />
                    <h3 className="text-sm font-semibold">Volume de Atendimentos (7 dias)</h3>
                  </div>
                  <AvatarGroupComb members={onlineTeam} ringColor={tokens.surface} />
                </div>
                <div className="h-44 flex items-end justify-between gap-3 pt-4">
                  {WEEKLY_DATA.map((bar) => (
                    <div key={bar.day} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                      <span className="text-[11px] font-medium v3-tabular" style={{ color: tokens.textMuted }}>
                        {bar.count}
                      </span>
                      <div
                        className="w-full max-w-[44px] rounded-t-lg v3-morph"
                        style={{
                          height: `${Math.round((bar.count / 90) * 100)}%`,
                          backgroundColor: bar.day === 'Hoje' ? tokens.accent : tokens.primary,
                          opacity: bar.day === 'Hoje' ? 1 : 0.82,
                        }}
                      />
                      <span className="text-[11px]" style={{ color: tokens.textMuted }}>
                        {bar.day}
                      </span>
                    </div>
                  ))}
                </div>
              </SpotlightGlassCard>
            </div>
          )}

          {/* ════════════════════════════════════════════════════════════════════
              3. PIPELINES (SpotlightGlassCard + AnimatedCounter per Column!)
             ════════════════════════════════════════════════════════════════════ */}
          {activeModule === 'pipelines' && (
            <div key="v3-pipe" className="flex-1 min-h-0 flex flex-col gap-3.5 overflow-hidden v3-page-in">
              <div
                className={`flex-shrink-0 px-5 py-4 rounded-2xl flex items-center justify-between ${glassClass}`}
                style={{ backgroundColor: glassSurface, border: `1px solid ${tokens.glassBorder}` }}
              >
                <div>
                  <h2 className="text-base font-semibold tracking-tight">Pipeline Comercial</h2>
                  <p className="text-xs mt-0.5" style={{ color: tokens.textMuted }}>
                    Clique em &ldquo;Avançar etapa&rdquo; e observe o <code className="font-mono">AnimatedCounter</code> das colunas recalcular suavemente.
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-[11px]" style={{ color: tokens.textMuted }}>
                    Valor total
                  </div>
                  <div className="text-lg font-semibold">
                    <AnimatedCounter value={totalPipelineValue} formatter={formatBRL} />
                  </div>
                </div>
              </div>

              <div className="flex-1 overflow-x-auto overflow-y-hidden pb-1">
                <div className="h-full flex gap-3.5 min-w-max">
                  {PIPELINE_STAGES.map((stage) => {
                    const stageDeals = deals.filter((d) => d.stageId === stage.id);
                    const stageSum = stageDeals.reduce((s, d) => s + d.value, 0);
                    return (
                      <div
                        key={stage.id}
                        className={`w-[282px] flex flex-col rounded-2xl overflow-hidden ${glassClass}`}
                        style={{ backgroundColor: glassSurface, border: `1px solid ${tokens.glassBorder}` }}
                      >
                        <div className="px-4 py-3 border-b flex items-center justify-between" style={{ borderColor: tokens.border }}>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold">{stage.label}</span>
                            <span
                              className="text-[11px] px-1.5 py-0.5 rounded-md v3-tabular"
                              style={{ backgroundColor: glassStrong, color: tokens.textMuted }}
                            >
                              {stageDeals.length}
                            </span>
                          </div>
                          <span className="text-xs font-medium" style={{ color: tokens.textMuted }}>
                            <AnimatedCounter value={stageSum} formatter={formatBRL} />
                          </span>
                        </div>

                        <div className="flex-1 overflow-y-auto p-2.5 space-y-2.5">
                          {stageDeals.map((deal) => (
                            <SpotlightGlassCard
                              key={deal.id}
                              surfaceColor={glassStrong}
                              borderColor={tokens.glassBorder}
                              spotlightColor={spotlightTint}
                              mode={mode}
                              enabled={spotlightEnabled}
                              interactiveLift
                              radius={13}
                              className="p-3.5 v3-stagger-item"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <span className="text-[13px] font-semibold leading-snug">{deal.title}</span>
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
                                <span className="text-sm font-semibold v3-tabular">{formatBRL(deal.value)}</span>
                                <button
                                  type="button"
                                  onClick={() => handleAdvanceDeal(deal.id)}
                                  className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-1 rounded-lg cursor-pointer v3-btn"
                                  style={{ backgroundColor: tokens.primarySoft, color: tokens.primarySoftText }}
                                >
                                  Avançar
                                  <ArrowRight className="h-3 w-3" />
                                </button>
                              </div>
                            </SpotlightGlassCard>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ════════════════════════════════════════════════════════════════════
              4. APARÊNCIA WHITE-LABEL (`ui_themes` + Shake + StateSwap + SuccessCheck + SpringToggle)
             ════════════════════════════════════════════════════════════════════ */}
          {activeModule === 'appearance' && (
            <div key="v3-app" className="flex-1 min-h-0 overflow-y-auto v3-page-in">
              <div
                className={`max-w-5xl mx-auto p-5 rounded-2xl space-y-5 ${glassClass}`}
                style={{ backgroundColor: glassSurface, border: `1px solid ${tokens.glassBorder}` }}
              >
                <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b" style={{ borderColor: tokens.border }}>
                  <div>
                    <h2 className="text-lg font-semibold tracking-tight">
                      Aparência & White-Label (<code className="font-mono text-base">ui_themes</code>)
                    </h2>
                    <p className="text-xs mt-1" style={{ color: tokens.textMuted }}>
                      Teste: clique em <strong>Salvar tema</strong> (transitions.dev #04 + #10) ou digite um HEX inválido (ex.: <code className="font-mono">#ZZZZ</code>) e dê Enter (#12 Error Shake).
                    </p>
                  </div>

                  {/* transitions.dev #04 Text Swap + #10 Success Check */}
                  <button
                    type="button"
                    onClick={triggerSaveTheme}
                    className="inline-flex items-center justify-center min-w-[152px] px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer v3-btn"
                    style={{
                      backgroundColor: saveState === 'saved' ? tokens.success : tokens.primary,
                      color: saveState === 'saved' ? '#FFFFFF' : tokens.primaryFg,
                    }}
                  >
                    {saveState === 'idle' && (
                      <span key="idle" className="v3-text-swap">
                        <Check className="h-3.5 w-3.5" />
                        Salvar tema
                      </span>
                    )}
                    {saveState === 'saving' && (
                      <span key="saving" className="v3-text-swap">
                        Salvando…
                      </span>
                    )}
                    {saveState === 'saved' && (
                      <span key="saved" className="v3-text-swap">
                        <SuccessCheckIcon size={15} color="#FFFFFF" />
                        Salvo em ui_themes
                      </span>
                    )}
                  </button>
                </div>

                {/* 10 Presets in SpotlightGlassCard */}
                <div>
                  <div className="text-xs font-semibold mb-2.5">10 Presets White-Label</div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
                    {presets.map((preset) => {
                      const active = preset.id === activePresetId;
                      return (
                        <SpotlightGlassCard
                          key={preset.id}
                          surfaceColor={active ? tokens.primarySoft : glassStrong}
                          borderColor={active ? tokens.primary : tokens.glassBorder}
                          spotlightColor={preset.accentColor}
                          mode={mode}
                          enabled={spotlightEnabled}
                          interactiveLift
                          radius={13}
                          onClick={() => applyPreset(preset)}
                          className="p-3 cursor-pointer"
                        >
                          <div className="text-xs font-semibold truncate">{preset.name}</div>
                          <div className="flex items-center gap-1.5 mt-2">
                            <span className="h-4 flex-1 rounded-md border" style={{ backgroundColor: preset.primaryColor, borderColor: 'rgba(0,0,0,0.1)' }} />
                            <span className="h-4 flex-1 rounded-md border" style={{ backgroundColor: preset.secondaryColor, borderColor: 'rgba(0,0,0,0.1)' }} />
                            <span className="h-4 flex-1 rounded-md border" style={{ backgroundColor: preset.accentColor, borderColor: 'rgba(0,0,0,0.1)' }} />
                          </div>
                        </SpotlightGlassCard>
                      );
                    })}
                  </div>
                </div>

                {/* 3 Colors + HEX Shake Validation + SpringToggles + Uploads */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                  <div className="lg:col-span-7 space-y-4">
                    <div className="p-4 rounded-xl border space-y-3" style={{ backgroundColor: glassStrong, borderColor: tokens.border }}>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold">Paleta (Primária, Secundária e Destaque)</span>
                        <span
                          className="text-[11px] font-medium px-2 py-0.5 rounded-full v3-tabular"
                          style={{ backgroundColor: tokens.successSoft, color: tokens.success }}
                        >
                          WCAG {tokens.contrast.primaryButton}:1 ·{' '}
                          {tokens.contrast.primaryButton >= 7 ? 'AAA ✓' : 'AA ✓'}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {/* Primary with Error Shake Validation */}
                        <div
                          className={`p-3 rounded-xl border space-y-1.5 ${hexShakeError ? 'v3-shake' : ''}`}
                          style={{
                            backgroundColor: tokens.surface,
                            borderColor: hexShakeError ? tokens.danger : tokens.border,
                          }}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold">Primária</span>
                            <input
                              type="color"
                              value={primaryColor}
                              onChange={(e) => {
                                const val = e.target.value.toUpperCase();
                                setPrimaryColor(val);
                                setPrimaryHexInput(val);
                              }}
                              className="h-6 w-7 cursor-pointer border-0 bg-transparent"
                            />
                          </div>
                          <input
                            type="text"
                            value={primaryHexInput}
                            onChange={(e) => setPrimaryHexInput(e.target.value)}
                            onBlur={handlePrimaryHexCommit}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') handlePrimaryHexCommit();
                            }}
                            className="w-full text-[11px] font-mono px-2 py-1 rounded border outline-none"
                            style={{
                              borderColor: hexShakeError ? tokens.danger : tokens.border,
                              color: hexShakeError ? tokens.danger : tokens.text,
                            }}
                          />
                          {hexShakeError && (
                            <span className="text-[10px] font-medium block" style={{ color: tokens.danger }}>
                              HEX inválido (use #RRGGBB)
                            </span>
                          )}
                        </div>

                        <label
                          className="p-3 rounded-xl border flex flex-col justify-between cursor-pointer"
                          style={{ backgroundColor: tokens.surface, borderColor: tokens.border }}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold">Secundária</span>
                            <input
                              type="color"
                              value={secondaryColor}
                              onChange={(e) => setSecondaryColor(e.target.value.toUpperCase())}
                              className="h-6 w-7 cursor-pointer border-0 bg-transparent"
                            />
                          </div>
                          <span className="text-[11px] font-mono v3-tabular" style={{ color: tokens.textMuted }}>
                            {secondaryColor}
                          </span>
                        </label>

                        <label
                          className="p-3 rounded-xl border flex flex-col justify-between cursor-pointer"
                          style={{ backgroundColor: tokens.surface, borderColor: tokens.border }}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold">Destaque</span>
                            <input
                              type="color"
                              value={accentColor}
                              onChange={(e) => setAccentColor(e.target.value.toUpperCase())}
                              className="h-6 w-7 cursor-pointer border-0 bg-transparent"
                            />
                          </div>
                          <span className="text-[11px] font-mono v3-tabular" style={{ color: tokens.textMuted }}>
                            {accentColor}
                          </span>
                        </label>
                      </div>
                    </div>

                    {/* Motion & Surface Spring Toggles */}
                    <div className="p-4 rounded-xl border space-y-3" style={{ backgroundColor: glassStrong, borderColor: tokens.border }}>
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-xs font-semibold">Brilho especular ao cursor (react-bits Spotlight)</div>
                          <div className="text-[11px]" style={{ color: tokens.textMuted }}>
                            Ilumina sutilmente a borda de 1px nos cards de vidro aéreo.
                          </div>
                        </div>
                        <SpringToggle
                          checked={spotlightEnabled}
                          onChange={setSpotlightEnabled}
                          activeColor={tokens.primary}
                          trackColor={tokens.borderStrong}
                          thumbColor="#FFFFFF"
                          ariaLabel="Ativar brilho especular"
                        />
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 border-t" style={{ borderColor: tokens.border }}>
                        {(
                          [
                            { label: 'Logo Claro', url: logoLightUrl, set: setLogoLightUrl },
                            { label: 'Logo Escuro', url: logoDarkUrl, set: setLogoDarkUrl },
                            { label: 'Favicon', url: faviconUrl, set: setFaviconUrl },
                            { label: 'Capa Login', url: loginBgUrl, set: setLoginBgUrl },
                          ] as const
                        ).map((slot) => (
                          <label
                            key={slot.label}
                            className="p-2.5 rounded-xl border border-dashed flex flex-col items-center gap-1 cursor-pointer v3-btn"
                            style={{ backgroundColor: tokens.surface, borderColor: slot.url ? tokens.primary : tokens.borderStrong }}
                          >
                            <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e, slot.set)} />
                            {slot.url ? (
                              <img src={slot.url} alt={slot.label} className="h-7 w-full object-contain" />
                            ) : (
                              <Upload className="h-3.5 w-3.5" style={{ color: tokens.textMuted }} />
                            )}
                            <span className="text-[11px] font-medium">{slot.label}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Right: Brand Name + Login Preview */}
                  <div className="lg:col-span-5 space-y-4">
                    <div className="p-4 rounded-xl border space-y-3" style={{ backgroundColor: glassStrong, borderColor: tokens.border }}>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[10px] font-medium mb-1" style={{ color: tokens.textMuted }}>
                            Nome da Marca
                          </label>
                          <input
                            type="text"
                            value={brandName}
                            onChange={(e) => setBrandName(e.target.value)}
                            className="w-full px-2.5 py-1.5 rounded-lg border text-xs outline-none"
                            style={{ backgroundColor: tokens.surface, borderColor: tokens.borderStrong }}
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-medium mb-1" style={{ color: tokens.textMuted }}>
                            Novo preset
                          </label>
                          <input
                            type="text"
                            value={newPresetName}
                            onChange={(e) => setNewPresetName(e.target.value)}
                            placeholder="Ex.: Cliente X"
                            className="w-full px-2.5 py-1.5 rounded-lg border text-xs outline-none"
                            style={{ backgroundColor: tokens.surface, borderColor: tokens.borderStrong }}
                          />
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-1">
                        <span className="text-[11px] font-semibold" style={{ color: tokens.textMuted }}>
                          Tela de Login
                        </span>
                        <SlidingTabs
                          items={[
                            { id: 'editorial', label: 'Editorial' },
                            { id: 'split', label: 'Split' },
                            { id: 'minimal', label: 'Minimal' },
                          ]}
                          value={loginStyle}
                          onChange={setLoginStyle}
                          barBg={tokens.canvas}
                          pillBg={tokens.surface}
                          activeText={tokens.text}
                          mutedText={tokens.textMuted}
                          borderColor={tokens.border}
                        />
                      </div>

                      <div
                        className="h-44 rounded-xl border overflow-hidden flex"
                        style={{ backgroundColor: tokens.canvas, borderColor: tokens.border }}
                      >
                        {loginStyle !== 'minimal' && (
                          <div
                            className="w-2/5 p-3.5 flex flex-col justify-between relative"
                            style={{
                              backgroundColor: tokens.primary,
                              color: tokens.primaryFg,
                              backgroundImage: loginBgUrl ? `url(${loginBgUrl})` : undefined,
                              backgroundSize: 'cover',
                              backgroundPosition: 'center',
                            }}
                          >
                            {loginBgUrl && <div className="absolute inset-0 bg-black/45" />}
                            <div className="relative z-10 text-[9px] uppercase tracking-widest opacity-80">{brandName}</div>
                            <div className="relative z-10 text-[11px] font-medium leading-snug">
                              Operação fluida, humana e com a sua identidade.
                            </div>
                          </div>
                        )}
                        <div className="flex-1 p-4 flex flex-col justify-center gap-2" style={{ backgroundColor: tokens.surface }}>
                          <BrandMark variant={logoMark} color={tokens.primary} accent={tokens.accent} customUrl={activeLogoUrl} size={18} />
                          <div className="text-xs font-semibold">Entrar em {brandName}</div>
                          <div className="h-6 rounded border px-2 flex items-center text-[10px]" style={{ borderColor: tokens.border, color: tokens.textMuted }}>
                            camila@empresa.com.br
                          </div>
                          <div className="h-7 rounded flex items-center justify-center text-[10px] font-semibold" style={{ backgroundColor: tokens.primary, color: tokens.primaryFg }}>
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

          {/* ════════════════════════════════════════════════════════════════════
              5. SECONDARY MODULES (Contatos / Agentes / Jornadas / Canais / Outros)
             ════════════════════════════════════════════════════════════════════ */}
          {(activeModule === 'contacts' ||
            activeModule === 'agents' ||
            activeModule === 'journeys' ||
            activeModule === 'campaigns' ||
            activeModule === 'channels' ||
            activeModule === 'team' ||
            activeModule === 'labels') && (
            <div key={`v3-sec-${activeModule}`} className="flex-1 min-h-0 overflow-y-auto v3-page-in">
              <div
                className={`p-5 rounded-2xl space-y-4 ${glassClass}`}
                style={{ backgroundColor: glassSurface, border: `1px solid ${tokens.glassBorder}` }}
              >
                <div className="pb-3 border-b flex items-center justify-between" style={{ borderColor: tokens.border }}>
                  <h2 className="text-base font-semibold capitalize">{activeModule}</h2>
                  <span className="text-xs" style={{ color: tokens.textMuted }}>
                    Vidro Arquitetônico Aéreo · {brandName}
                  </span>
                </div>

                {activeModule === 'agents' && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                    {agents.map((ag) => (
                      <SpotlightGlassCard
                        key={ag.id}
                        surfaceColor={glassStrong}
                        borderColor={tokens.glassBorder}
                        spotlightColor={spotlightTint}
                        mode={mode}
                        enabled={spotlightEnabled}
                        radius={14}
                        className="p-4 space-y-3"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="text-sm font-semibold">{ag.name}</div>
                            <div className="text-[11px]" style={{ color: tokens.textMuted }}>{ag.channel}</div>
                          </div>
                          <SpringToggle
                            checked={ag.active}
                            onChange={(next) =>
                              setAgents((prev) => prev.map((a) => (a.id === ag.id ? { ...a, active: next } : a)))
                            }
                            activeColor={tokens.success}
                            trackColor={tokens.borderStrong}
                            thumbColor="#FFFFFF"
                            ariaLabel={`Alternar ${ag.name}`}
                          />
                        </div>
                        <p className="text-xs" style={{ color: tokens.textMuted }}>{ag.role}</p>
                      </SpotlightGlassCard>
                    ))}
                  </div>
                )}

                {activeModule === 'journeys' && (
                  <div className="space-y-2.5">
                    {journeys.map((jn) => (
                      <div
                        key={jn.id}
                        className="p-4 rounded-xl border flex items-center justify-between"
                        style={{ backgroundColor: glassStrong, borderColor: tokens.border }}
                      >
                        <div>
                          <div className="text-sm font-semibold">{jn.name}</div>
                          <div className="text-xs" style={{ color: tokens.textMuted }}>{jn.trigger}</div>
                        </div>
                        <SpringToggle
                          checked={jn.active}
                          onChange={(next) =>
                            setJourneys((prev) => prev.map((j) => (j.id === jn.id ? { ...j, active: next } : j)))
                          }
                          activeColor={tokens.primary}
                          trackColor={tokens.borderStrong}
                          thumbColor="#FFFFFF"
                          ariaLabel={`Alternar ${jn.name}`}
                        />
                      </div>
                    ))}
                  </div>
                )}

                {activeModule === 'channels' && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                    {INITIAL_CHANNELS.map((ch) => (
                      <SpotlightGlassCard
                        key={ch.id}
                        surfaceColor={glassStrong}
                        borderColor={tokens.glassBorder}
                        spotlightColor={spotlightTint}
                        mode={mode}
                        enabled={spotlightEnabled}
                        radius={14}
                        className="p-4 space-y-2"
                      >
                        <div className="text-xs font-semibold">{ch.provider}</div>
                        <div className="text-sm font-semibold">{ch.name}</div>
                        <div className="text-xs v3-tabular" style={{ color: tokens.textMuted }}>
                          {ch.identifier} · {ch.messagesToday} msgs hoje
                        </div>
                      </SpotlightGlassCard>
                    ))}
                  </div>
                )}

                {(activeModule === 'contacts' ||
                  activeModule === 'campaigns' ||
                  activeModule === 'team' ||
                  activeModule === 'labels') && (
                  <div className="divide-y" style={{ borderColor: tokens.border }}>
                    {conversations.map((c) => (
                      <div key={c.id} className="py-3 flex items-center justify-between">
                        <div>
                          <div className="text-sm font-semibold">{c.contactName}</div>
                          <div className="text-xs" style={{ color: tokens.textMuted }}>
                            {c.company} · {c.email}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedConvId(c.id);
                            setActiveModule('conversations');
                          }}
                          className="px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer v3-btn"
                          style={{ backgroundColor: glassStrong, borderColor: tokens.border }}
                        >
                          Abrir chat
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
