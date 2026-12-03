import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeftRight,
  ArrowRight,
  Bot,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Command,
  GitBranch,
  Hand,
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
  RotateCcw,
  Search,
  Send,
  Settings,
  ShieldCheck,
  Sparkles,
  Sun,
  Tag,
  Upload,
  Users,
  X,
  Zap,
} from 'lucide-react';
import {
  computeThemeTokens,
  DEFAULT_THEME_PRESETS,
  pickAccessibleForeground,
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
import './design-lab-v2.css';

type V2Module =
  | 'today'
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

type SidebarTone = 'brand-ink' | 'frosted' | 'paper';

interface V2Conversation extends MockConversation {
  handledByAi?: boolean;
  aiAgentName?: string;
}

const AI_EXTRA_CONVERSATION: V2Conversation = {
  id: 'conv-ai-1',
  contactName: 'Beatriz Lima',
  company: 'Instituto Aura Estética',
  initials: 'BL',
  channel: 'WhatsApp',
  lastPreview: 'Quero saber valores do protocolo facial e horários disponíveis na sexta.',
  time: '14:26',
  unread: 1,
  status: 'open',
  stage: 'Novo Lead',
  dealValue: 2400,
  phone: '+55 (11) 97732-9910',
  email: 'beatriz@institutoaura.com.br',
  tags: ['Triagem IA', 'Agendamento'],
  handledByAi: true,
  aiAgentName: 'Lia · Triagem Clínica',
  messages: [
    {
      id: 'ai-m1',
      sender: 'client',
      author: 'Beatriz Lima',
      text: 'Oi! Vi o perfil de vocês no Instagram. Quero saber valores do protocolo facial e horários disponíveis na sexta.',
      time: '14:24',
    },
    {
      id: 'ai-m2',
      sender: 'agent',
      author: 'Lia (Agente IA)',
      text: 'Olá, Beatriz! O protocolo facial completo sai a R$ 480 com avaliação inclusa. Na sexta-feira tenho horários livres às 10h30 e às 15h00 — qual fica melhor para você?',
      time: '14:25',
    },
    {
      id: 'ai-m3',
      sender: 'client',
      author: 'Beatriz Lima',
      text: 'Quero às 15h00! E queria saber também se vocês fecham pacote para 3 pessoas da equipe.',
      time: '14:26',
    },
  ],
};

const QUICK_REPLIES = [
  {
    cmd: '/onboarding',
    label: 'Agendar onboarding',
    text: 'Perfeito! Consigo reservar terça às 10h para fazermos juntos a configuração das cores, logo e canais. Confirmo para você?',
  },
  {
    cmd: '/proposta',
    label: 'Resumo da proposta',
    text: 'Acabei de atualizar a proposta comercial com acesso White-Label completo e migração assistida do WhatsApp Oficial.',
  },
  {
    cmd: '/migracao',
    label: 'Migração WhatsApp',
    text: 'Sim! Fazemos a transição para o WhatsApp Cloud API mantendo seu número atual e estruturando as filas sem parar a recepção.',
  },
];

const STAGE_LABELS = ['Novo Lead', 'Qualificação', 'Proposta enviada', 'Fechamento', 'Cliente ativo'];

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

export default function DesignLabV2Page() {
  // Sally's default posture: Brand-Ink Sidebar + Warm Architectural Stage + Selective Frost
  const [sidebarTone, setSidebarTone] = useState<SidebarTone>('brand-ink');
  const [mode, setMode] = useState<ThemeMode>('light');
  const [activeModule, setActiveModule] = useState<V2Module>('conversations');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [settingsExpanded, setSettingsExpanded] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [commandOpen, setCommandOpen] = useState(false);
  const [commandQuery, setCommandQuery] = useState('');

  // White-label theme state (`ui_themes`)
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
  const [newPresetName, setNewPresetName] = useState('');

  // Forgiving Undo Toast (Don Norman reversibility principle)
  const [toast, setToast] = useState<{ message: string; undo?: () => void } | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Conversations with attention-triaged queue (includes AI handoff!)
  const [conversations, setConversations] = useState<V2Conversation[]>(() => [
    INITIAL_CONVERSATIONS[1], // Rafael Mendes (18 min SLA)
    INITIAL_CONVERSATIONS[0], // Mariana Costa
    AI_EXTRA_CONVERSATION, // Beatriz Lima (Lia IA ativa)
    INITIAL_CONVERSATIONS[2], // Fernanda Alencar
    INITIAL_CONVERSATIONS[3], // Lucas Tavares (resolved)
  ]);
  const [selectedConvId, setSelectedConvId] = useState<string>(INITIAL_CONVERSATIONS[0].id);
  const [convSearch, setConvSearch] = useState('');
  const [composerMode, setComposerMode] = useState<'reply' | 'note'>('reply');
  const [draftText, setDraftText] = useState('');
  const [isTypingReply, setIsTypingReply] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Pipelines, Agents, Journeys
  const [deals, setDeals] = useState<MockDeal[]>(INITIAL_DEALS);
  const [recentlyMovedDealId, setRecentlyMovedDealId] = useState<string | null>(null);
  const [agents, setAgents] = useState<MockAgent[]>(INITIAL_AGENTS);
  const [journeys, setJourneys] = useState<MockJourney[]>(INITIAL_JOURNEYS);
  const [contactSearch, setContactSearch] = useState('');

  const tokens = useMemo(
    () => computeThemeTokens(primaryColor, secondaryColor, accentColor, mode, 0.78),
    [primaryColor, secondaryColor, accentColor, mode],
  );

  // Sidebar palette derived cleanly according to chosen SidebarTone
  const sidebarColors = useMemo(() => {
    if (sidebarTone === 'brand-ink') {
      const bg = mode === 'dark' ? tokens.sidebarBg : primaryColor;
      const fg = pickAccessibleForeground(bg, '#141715', '#F6F4EF');
      const isLightFg = fg === '#F6F4EF';
      return {
        bg,
        fg,
        muted: isLightFg ? 'rgba(246, 244, 239, 0.66)' : 'rgba(20, 23, 21, 0.62)',
        activeBg: isLightFg ? 'rgba(255, 255, 255, 0.13)' : 'rgba(0, 0, 0, 0.08)',
        activeBorder: tokens.accent,
        divider: isLightFg ? 'rgba(255, 255, 255, 0.10)' : 'rgba(0, 0, 0, 0.09)',
        logoColor: fg,
      };
    }
    if (sidebarTone === 'frosted') {
      return {
        bg: tokens.surfaceGlass,
        fg: tokens.text,
        muted: tokens.textMuted,
        activeBg: tokens.primarySoft,
        activeBorder: tokens.primary,
        divider: tokens.border,
        logoColor: tokens.primary,
      };
    }
    return {
      bg: tokens.canvas,
      fg: tokens.text,
      muted: tokens.textMuted,
      activeBg: tokens.surface,
      activeBorder: tokens.primary,
      divider: tokens.border,
      logoColor: tokens.primary,
    };
  }, [sidebarTone, mode, primaryColor, tokens]);

  const showToast = (message: string, undo?: () => void) => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setToast({ message, undo });
    toastTimerRef.current = window.setTimeout(() => setToast(null), 4500);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((p) => !p);
      } else if (e.key === 'Escape') {
        setCommandOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const prev = document.title;
    document.title = `${brandName} · V2 Autoral`;
    return () => {
      document.title = prev;
    };
  }, [brandName]);

  const selectedConv = useMemo(
    () => conversations.find((c) => c.id === selectedConvId) ?? conversations[0],
    [conversations, selectedConvId],
  );

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [selectedConv?.messages.length, isTypingReply]);

  // Sally's Attention-Triaged Conversation Buckets (Reduces Queue Anxiety!)
  const triagedQueues = useMemo(() => {
    const q = convSearch.trim().toLowerCase();
    const visible = conversations.filter((c) => {
      if (!q) return true;
      return (
        c.contactName.toLowerCase().includes(q) ||
        c.company.toLowerCase().includes(q) ||
        c.lastPreview.toLowerCase().includes(q)
      );
    });

    const needsAttention = visible.filter(
      (c) => c.status !== 'resolved' && !c.handledByAi && (c.agingMinutes || c.unread > 0),
    );
    const withAi = visible.filter((c) => c.status !== 'resolved' && c.handledByAi);
    const active = visible.filter(
      (c) => c.status !== 'resolved' && !c.handledByAi && !c.agingMinutes && c.unread === 0,
    );
    const resolved = visible.filter((c) => c.status === 'resolved');

    return { needsAttention, withAi, active, resolved };
  }, [conversations, convSearch]);

  const applyPreset = (preset: UiThemePreset) => {
    setActivePresetId(preset.id);
    setBrandName(preset.brandName);
    setPrimaryColor(preset.primaryColor);
    setSecondaryColor(preset.secondaryColor);
    setAccentColor(preset.accentColor);
    setLoginStyle(preset.loginStyle);
    setLogoMark(preset.logoMark);
    setHasUnsavedChanges(false);
    showToast(`Tema "${preset.name}" aplicado ao workspace`);
  };

  const handleSaveTheme = () => {
    const name = newPresetName.trim();
    if (name) {
      const created: UiThemePreset = {
        id: `custom-${Date.now()}`,
        name,
        tagline: 'Identidade personalizada salva em ui_themes.',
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
      showToast(`Novo tema "${name}" criado na tabela ui_themes`);
    } else {
      setPresets((prev) =>
        prev.map((p) =>
          p.id === activePresetId
            ? { ...p, brandName, primaryColor, secondaryColor, accentColor, loginStyle, logoMark }
            : p,
        ),
      );
      setHasUnsavedChanges(false);
      showToast('Alterações salvas no tema ativo');
    }
  };

  const handleSelectConversation = (convId: string) => {
    setSelectedConvId(convId);
    setConversations((prev) => prev.map((c) => (c.id === convId ? { ...c, unread: 0 } : c)));
  };

  const handleTakeOverFromAi = (convId: string) => {
    const prevSnapshot = conversations;
    setConversations((prev) =>
      prev.map((c) =>
        c.id === convId
          ? {
              ...c,
              handledByAi: false,
              messages: [
                ...c.messages,
                {
                  id: `handoff-${Date.now()}`,
                  sender: 'note',
                  author: 'Sistema',
                  text: 'Camila Rocha assumiu este atendimento da Lia (Agente IA).',
                  time: 'Agora',
                },
              ],
            }
          : c,
      ),
    );
    showToast('Você assumiu o atendimento da IA', () => setConversations(prevSnapshot));
  };

  const handleResolveConversation = (convId: string) => {
    const target = conversations.find((c) => c.id === convId);
    if (!target) return;
    const prevStatus = target.status;
    const nextStatus = prevStatus === 'resolved' ? 'open' : 'resolved';
    setConversations((prev) =>
      prev.map((c) => (c.id === convId ? { ...c, status: nextStatus, agingMinutes: undefined } : c)),
    );
    showToast(
      nextStatus === 'resolved'
        ? `Conversa com ${target.contactName} resolvida`
        : `Conversa com ${target.contactName} reaberta`,
      () => {
        setConversations((prev) =>
          prev.map((c) => (c.id === convId ? { ...c, status: prevStatus } : c)),
        );
      },
    );
  };

  const handleCycleStage = (convId: string) => {
    setConversations((prev) =>
      prev.map((c) => {
        if (c.id !== convId) return c;
        const idx = STAGE_LABELS.indexOf(c.stage);
        const nextStage = STAGE_LABELS[(idx + 1) % STAGE_LABELS.length];
        showToast(`Etapa de ${c.contactName} atualizada para "${nextStage}"`);
        return { ...c, stage: nextStage };
      }),
    );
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
              handledByAi: composerMode === 'reply' ? false : c.handledByAi,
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
            c.id === currentId
              ? {
                  ...c,
                  lastPreview: 'Combinado! Fico no aguardo então, muito obrigado.',
                  time: replyTime,
                  messages: [
                    ...c.messages,
                    {
                      id: `reply-${Date.now()}`,
                      sender: 'client',
                      author: currentContact,
                      text: 'Combinado! Fico no aguardo então, muito obrigado.',
                      time: replyTime,
                    },
                  ],
                }
              : c,
          ),
        );
      }, 1200);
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

  const handleImageUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    setter: (url: string | null) => void,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setter(URL.createObjectURL(file));
    setHasUnsavedChanges(true);
  };

  const frostClass = mode === 'dark' ? 'v2-frost-dark' : 'v2-frost-light';
  const stageShadow = mode === 'dark' ? 'v2-stage-dark' : 'v2-stage-light';
  const activeLogoUrl = mode === 'dark' ? logoDarkUrl || logoLightUrl : logoLightUrl;
  const totalUnread = conversations.reduce((s, c) => s + c.unread, 0);
  const slaOpenCount = conversations.filter((c) => Boolean(c.agingMinutes)).length;
  const activeAgentsCount = agents.filter((a) => a.active).length;

  const navSections: Array<{
    title: string;
    items: Array<{
      id: V2Module;
      label: string;
      icon: React.ComponentType<{ className?: string }>;
      badge?: number;
      accentBadge?: boolean;
    }>;
  }> = [
    {
      title: 'Atendimento',
      items: [
        { id: 'today', label: 'Hoje', icon: LayoutDashboard },
        { id: 'conversations', label: 'Conversas', icon: MessageSquare, badge: totalUnread + slaOpenCount, accentBadge: true },
        { id: 'pipelines', label: 'Pipelines', icon: Kanban, badge: deals.length },
        { id: 'contacts', label: 'Contatos', icon: Users },
      ],
    },
    {
      title: 'Inteligência',
      items: [
        { id: 'agents', label: 'Agentes IA', icon: Bot, badge: activeAgentsCount },
        { id: 'journeys', label: 'Jornadas', icon: GitBranch },
        { id: 'campaigns', label: 'Campanhas', icon: Megaphone },
      ],
    },
    {
      title: 'Workspace',
      items: [{ id: 'channels', label: 'Canais', icon: Plug }],
    },
  ];

  const renderQueueGroup = (title: string, items: V2Conversation[], highlight?: 'sla' | 'ai') => {
    if (items.length === 0) return null;
    return (
      <div className="space-y-1">
        <div className="px-2.5 pt-2 pb-1 flex items-center justify-between">
          <span
            className="text-[10px] font-semibold uppercase tracking-wider"
            style={{
              color:
                highlight === 'sla'
                  ? tokens.warning
                  : highlight === 'ai'
                    ? tokens.primarySoftText
                    : tokens.textMuted,
            }}
          >
            {title}
          </span>
          <span className="text-[10px] v2-tabular" style={{ color: tokens.textMuted }}>
            {items.length}
          </span>
        </div>

        {items.map((conv) => {
          const active = conv.id === selectedConv?.id;
          return (
            <button
              key={conv.id}
              type="button"
              onClick={() => handleSelectConversation(conv.id)}
              className="relative w-full text-left px-3 py-2.5 rounded-xl border cursor-pointer v2-press"
              style={{
                backgroundColor: active ? tokens.primarySoft : 'transparent',
                borderColor: active ? tokens.borderStrong : 'transparent',
              }}
            >
              {/* Calm 3px vertical SLA bar instead of screaming red badges */}
              {conv.agingMinutes && (
                <span
                  className="absolute left-0 top-2.5 bottom-2.5 w-[3px] rounded-r-full"
                  style={{ backgroundColor: tokens.warning }}
                />
              )}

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
                <span className="text-[11px] flex-shrink-0 v2-tabular" style={{ color: tokens.textMuted }}>
                  {conv.time}
                </span>
              </div>

              <p className="text-xs mt-1.5 line-clamp-1" style={{ color: tokens.textMuted }}>
                {conv.lastPreview}
              </p>

              <div className="flex items-center justify-between mt-2">
                <div className="flex items-center gap-1.5">
                  {conv.handledByAi ? (
                    <span
                      className="inline-flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded-md"
                      style={{ backgroundColor: tokens.primarySoft, color: tokens.primarySoftText }}
                    >
                      <Bot className="h-2.5 w-2.5" />
                      Lia IA ativa
                    </span>
                  ) : conv.agingMinutes ? (
                    <span
                      className="inline-flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded-md v2-tabular"
                      style={{ backgroundColor: tokens.warningSoft, color: tokens.warning }}
                    >
                      <Clock className="h-2.5 w-2.5" />
                      Aguardando {conv.agingMinutes}m
                    </span>
                  ) : (
                    <span className="text-[10px]" style={{ color: tokens.textMuted }}>
                      {conv.channel} · {conv.stage}
                    </span>
                  )}
                </div>

                {conv.unread > 0 && (
                  <span
                    className="h-4 min-w-4 px-1.5 rounded-full inline-flex items-center justify-center text-[10px] font-semibold v2-tabular"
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
    );
  };

  return (
    <div
      data-design-lab-v2="true"
      className="h-dvh w-full flex flex-col overflow-hidden v2-morph"
      style={{
        background: sidebarTone === 'frosted' ? tokens.ambientBackdrop : tokens.canvas,
        color: tokens.text,
      }}
    >
      {/* ─── ULTRA-SLIM EDITORIAL STUDIO RIBBON (36px — unobtrusive, lets the product shine!) ─── */}
      <div
        className={`flex-shrink-0 h-9 px-4 flex items-center justify-between text-[11px] border-b v2-morph ${frostClass}`}
        style={{
          backgroundColor: tokens.surfaceGlassStrong,
          borderColor: tokens.border,
        }}
      >
        <div className="flex items-center gap-2.5">
          <span
            className="inline-flex items-center gap-1 font-semibold px-2 py-0.5 rounded-full"
            style={{ backgroundColor: tokens.accentSoft, color: tokens.accentSoftText }}
          >
            <Sparkles className="h-3 w-3" />
            V2 · Visão Autoral da Sally
          </span>
          <span className="hidden md:inline" style={{ color: tokens.textMuted }}>
            Chassi 2 planos · Transparência seletiva · Fila triada por atenção
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Sidebar Tone Switcher */}
          <div
            className="hidden sm:inline-flex items-center p-0.5 rounded-md border"
            style={{ backgroundColor: tokens.canvas, borderColor: tokens.border }}
          >
            {(
              [
                { id: 'brand-ink', label: 'Sidebar Tinta' },
                { id: 'frosted', label: 'Sidebar Vidro' },
                { id: 'paper', label: 'Sidebar Papel' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSidebarTone(opt.id)}
                className="px-2 py-0.5 rounded text-[11px] font-medium cursor-pointer v2-press"
                style={{
                  backgroundColor: sidebarTone === opt.id ? tokens.surface : 'transparent',
                  color: sidebarTone === opt.id ? tokens.text : tokens.textMuted,
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setMode((m) => (m === 'light' ? 'dark' : 'light'))}
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border font-medium cursor-pointer v2-press"
            style={{ backgroundColor: tokens.surface, borderColor: tokens.border, color: tokens.text }}
          >
            {mode === 'light' ? <Moon className="h-3 w-3" /> : <Sun className="h-3 w-3" />}
            {mode === 'light' ? 'Escuro' : 'Claro'}
          </button>

          <Link
            to="/design-lab"
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border font-medium v2-press"
            style={{ borderColor: tokens.border, color: tokens.textMuted }}
          >
            <ArrowLeftRight className="h-3 w-3" />
            Ver V1
          </Link>
        </div>
      </div>

      {/* ─── 2-PLANE ARCHITECTURE: SILENT CHASSIS (SIDEBAR) + ELEVATED WORKSPACE STAGE ─── */}
      <div className="flex-1 min-h-0 flex p-2.5 gap-2.5 overflow-hidden">
        {/* PLANE 0: CHASSIS SIDEBAR */}
        <nav
          className={`flex-shrink-0 flex flex-col justify-between rounded-[18px] overflow-hidden v2-morph ${
            sidebarTone === 'frosted' ? frostClass : ''
          }`}
          style={{
            width: sidebarCollapsed ? '68px' : '244px',
            backgroundColor: sidebarColors.bg,
            color: sidebarColors.fg,
            border:
              sidebarTone === 'brand-ink'
                ? '1px solid rgba(255,255,255,0.08)'
                : `1px solid ${sidebarColors.divider}`,
          }}
        >
          {/* Brand + Collapse */}
          <div className="p-3.5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="flex-shrink-0">
                  <BrandMark
                    variant={logoMark}
                    color={sidebarColors.logoColor}
                    accent={tokens.accent}
                    customUrl={activeLogoUrl}
                    size={26}
                  />
                </div>
                {!sidebarCollapsed && !activeLogoUrl && (
                  <div className="min-w-0">
                    <div className="text-sm font-semibold tracking-tight truncate">
                      {brandName}
                    </div>
                    <div className="text-[10px] truncate" style={{ color: sidebarColors.muted }}>
                      Atendimento & Receita
                    </div>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => setSidebarCollapsed((c) => !c)}
                title={sidebarCollapsed ? 'Expandir menu' : 'Recolher menu'}
                className="p-1.5 rounded-lg cursor-pointer v2-press"
                style={{ color: sidebarColors.muted }}
              >
                {sidebarCollapsed ? (
                  <PanelLeftOpen className="h-4 w-4" />
                ) : (
                  <PanelLeftClose className="h-4 w-4" />
                )}
              </button>
            </div>

            {/* Integrated Quick Command Trigger (eliminates wasted top header!) */}
            {!sidebarCollapsed && (
              <button
                type="button"
                onClick={() => setCommandOpen(true)}
                className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs cursor-pointer v2-press"
                style={{
                  backgroundColor:
                    sidebarTone === 'brand-ink' ? 'rgba(255,255,255,0.08)' : tokens.surface,
                  border: `1px solid ${sidebarColors.divider}`,
                  color: sidebarColors.muted,
                }}
              >
                <span className="inline-flex items-center gap-2">
                  <Search className="h-3.5 w-3.5" />
                  Ir rápido…
                </span>
                <kbd className="text-[10px] font-mono opacity-80">⌘K</kbd>
              </button>
            )}
          </div>

          {/* Scrollable Editorial Nav */}
          <div className="flex-1 overflow-y-auto px-2.5 pb-3 space-y-4">
            {navSections.map((sec) => (
              <div key={sec.title}>
                {!sidebarCollapsed && (
                  <div
                    className="px-2.5 mb-1.5 text-[10px] font-semibold uppercase tracking-wider"
                    style={{ color: sidebarColors.muted, opacity: 0.78 }}
                  >
                    {sec.title}
                  </div>
                )}
                <div className="space-y-0.5">
                  {sec.items.map((item) => {
                    const Icon = item.icon;
                    const active = activeModule === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setActiveModule(item.id)}
                        title={sidebarCollapsed ? item.label : undefined}
                        className="relative w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-[13px] font-medium cursor-pointer v2-press"
                        style={{
                          justifyContent: sidebarCollapsed ? 'center' : 'flex-start',
                          backgroundColor: active ? sidebarColors.activeBg : 'transparent',
                          color: active ? sidebarColors.fg : sidebarColors.muted,
                        }}
                      >
                        {active && (
                          <span
                            className="absolute left-0 top-2.5 bottom-2.5 w-[3px] rounded-r-full"
                            style={{ backgroundColor: sidebarColors.activeBorder }}
                          />
                        )}
                        <Icon className="h-[17px] w-[17px] flex-shrink-0" />
                        {!sidebarCollapsed && (
                          <span className="flex-1 text-left truncate">{item.label}</span>
                        )}
                        {!sidebarCollapsed && item.badge !== undefined && item.badge > 0 && (
                          <span
                            className="text-[10px] font-semibold px-1.5 py-0.5 rounded-md v2-tabular"
                            style={{
                              backgroundColor: item.accentBadge
                                ? tokens.accent
                                : sidebarTone === 'brand-ink'
                                  ? 'rgba(255,255,255,0.12)'
                                  : tokens.secondary,
                              color: item.accentBadge ? tokens.accentFg : sidebarColors.fg,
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
              <button
                type="button"
                onClick={() =>
                  sidebarCollapsed
                    ? setActiveModule('appearance')
                    : setSettingsExpanded((e) => !e)
                }
                title={sidebarCollapsed ? 'Ateliê de Marca & Configurações' : undefined}
                className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-[13px] font-medium cursor-pointer v2-press"
                style={{
                  justifyContent: sidebarCollapsed ? 'center' : 'flex-start',
                  color:
                    activeModule === 'appearance' ||
                    activeModule === 'team' ||
                    activeModule === 'labels'
                      ? sidebarColors.fg
                      : sidebarColors.muted,
                }}
              >
                <Settings className="h-[17px] w-[17px] flex-shrink-0" />
                {!sidebarCollapsed && (
                  <>
                    <span className="flex-1 text-left">Configurações</span>
                    {settingsExpanded ? (
                      <ChevronDown className="h-3.5 w-3.5 opacity-75" />
                    ) : (
                      <ChevronRight className="h-3.5 w-3.5 opacity-75" />
                    )}
                  </>
                )}
              </button>

              {!sidebarCollapsed && settingsExpanded && (
                <div
                  className="mt-1 ml-4 pl-2.5 border-l space-y-0.5 v2-anim-view"
                  style={{ borderColor: sidebarColors.divider }}
                >
                  {(
                    [
                      { id: 'appearance', label: 'Ateliê de Marca', icon: Palette, dot: hasUnsavedChanges },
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
                        className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer v2-press"
                        style={{
                          backgroundColor: active ? sidebarColors.activeBg : 'transparent',
                          color: active ? sidebarColors.fg : sidebarColors.muted,
                        }}
                      >
                        <SubIcon className="h-3.5 w-3.5 flex-shrink-0" />
                        <span className="flex-1 text-left truncate">{sub.label}</span>
                        {'dot' in sub && sub.dot && (
                          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: tokens.accent }} />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Agent Presence Footer */}
          <div
            className="p-3 border-t flex items-center gap-2.5"
            style={{ borderColor: sidebarColors.divider }}
          >
            <div
              className="h-8 w-8 rounded-full flex items-center justify-center text-xs font-semibold flex-shrink-0"
              style={{ backgroundColor: tokens.accent, color: tokens.accentFg }}
            >
              CR
            </div>
            {!sidebarCollapsed && (
              <div className="min-w-0 flex-1">
                <div className="text-xs font-medium truncate">Camila Rocha</div>
                <div className="text-[10px] flex items-center gap-1.5" style={{ color: sidebarColors.muted }}>
                  <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: tokens.success }} />
                  Disponível · Turno manhã
                </div>
              </div>
            )}
          </div>
        </nav>

        {/* PLANE 1: THE ELEVATED WORKSPACE STAGE */}
        <main
          className={`flex-1 min-w-0 min-h-0 flex flex-col rounded-[18px] border overflow-hidden v2-morph ${stageShadow}`}
          style={{
            backgroundColor: tokens.surface,
            borderColor: tokens.border,
          }}
        >
          {/* ════════════════════════════════════════════════════════════════════
              VIEW 1: HOJE (HUMAN-CENTERED MORNING DASHBOARD)
             ════════════════════════════════════════════════════════════════════ */}
          {activeModule === 'today' && (
            <div className="flex-1 min-h-0 overflow-y-auto p-7 space-y-6 v2-anim-view">
              <div className="flex flex-wrap items-end justify-between gap-4 pb-6 border-b" style={{ borderColor: tokens.border }}>
                <div>
                  <div className="text-xs font-medium mb-1" style={{ color: tokens.accentSoftText }}>
                    Resumo do turno · {brandName}
                  </div>
                  <h1 className="text-3xl font-normal v2-editorial-serif">
                    Bom dia, Camila.
                  </h1>
                  <p className="text-sm mt-1.5 max-w-xl leading-relaxed" style={{ color: tokens.textMuted }}>
                    Você tem <strong style={{ color: tokens.text }}>{slaOpenCount} atendimento aguardando resposta humana</strong>,{' '}
                    <strong style={{ color: tokens.text }}>{formatBRL(deals.reduce((s, d) => s + d.value, 0))}</strong> em negociação aberta e a agente Lia resolveu{' '}
                    <strong style={{ color: tokens.text }}>84%</strong> das triagens hoje.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveModule('conversations')}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold cursor-pointer v2-press"
                  style={{ backgroundColor: tokens.primary, color: tokens.primaryFg }}
                >
                  Ir para fila de atendimento
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* Clean Metric Band (Typography does the work — zero clutter!) */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: 'Primeira resposta média', value: '2m 14s', note: 'Meta: abaixo de 5m', positive: true },
                  { label: 'Conversas em aberto', value: String(conversations.filter((c) => c.status !== 'resolved').length), note: '1 com SLA aberto', positive: false },
                  { label: 'Receita no funil', value: formatBRL(deals.reduce((s, d) => s + d.value, 0)), note: `${deals.length} negócios ativos`, positive: true },
                  { label: 'Triagens pela IA', value: '61', note: '1 aguardando handoff', positive: true },
                ].map((m) => (
                  <div
                    key={m.label}
                    className="p-4 rounded-2xl border"
                    style={{ backgroundColor: tokens.surfaceSubtle, borderColor: tokens.border }}
                  >
                    <div className="text-xs" style={{ color: tokens.textMuted }}>
                      {m.label}
                    </div>
                    <div className="text-2xl font-semibold tracking-tight mt-2 v2-tabular">
                      {m.value}
                    </div>
                    <div
                      className="text-[11px] font-medium mt-1.5"
                      style={{ color: m.positive ? tokens.success : tokens.warning }}
                    >
                      {m.note}
                    </div>
                  </div>
                ))}
              </div>

              {/* Actionable Priority List (Clicking jumps directly into work!) */}
              <div className="space-y-3">
                <div className="text-xs font-semibold uppercase tracking-wider" style={{ color: tokens.textMuted }}>
                  O que merece sua atenção agora
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {conversations
                    .filter((c) => c.agingMinutes || c.handledByAi)
                    .map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => {
                          handleSelectConversation(c.id);
                          setActiveModule('conversations');
                        }}
                        className="p-4 rounded-2xl border text-left flex items-center justify-between gap-4 cursor-pointer v2-press"
                        style={{ backgroundColor: tokens.surfaceSubtle, borderColor: tokens.border }}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold truncate">{c.contactName}</span>
                            <span
                              className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
                              style={{
                                backgroundColor: c.handledByAi ? tokens.primarySoft : tokens.warningSoft,
                                color: c.handledByAi ? tokens.primarySoftText : tokens.warning,
                              }}
                            >
                              {c.handledByAi ? 'Handoff IA pronto' : `SLA ${c.agingMinutes} min`}
                            </span>
                          </div>
                          <p className="text-xs mt-1 truncate" style={{ color: tokens.textMuted }}>
                            {c.lastPreview}
                          </p>
                        </div>
                        <ArrowRight className="h-4 w-4 flex-shrink-0" style={{ color: tokens.textMuted }} />
                      </button>
                    ))}
                </div>
              </div>
            </div>
          )}

          {/* ════════════════════════════════════════════════════════════════════
              VIEW 2: CONVERSAS (TRIAGED QUEUE + STICKY FROSTED HEADER + AI HANDOFF)
             ════════════════════════════════════════════════════════════════════ */}
          {activeModule === 'conversations' && (
            <div className="flex-1 min-h-0 flex overflow-hidden v2-anim-view">
              {/* Attention-Triaged Conversation Rail */}
              <section
                className="w-[316px] flex-shrink-0 flex flex-col min-h-0 border-r"
                style={{
                  backgroundColor: tokens.surfaceSubtle,
                  borderColor: tokens.border,
                }}
              >
                <div className="p-3.5 border-b space-y-2.5" style={{ borderColor: tokens.border }}>
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-semibold tracking-tight">Fila de Atendimento</h2>
                    <span className="text-[11px] v2-tabular" style={{ color: tokens.textMuted }}>
                      {conversations.filter((c) => c.status !== 'resolved').length} abertas
                    </span>
                  </div>
                  <div
                    className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl border"
                    style={{ backgroundColor: tokens.surface, borderColor: tokens.border }}
                  >
                    <Search className="h-3.5 w-3.5" style={{ color: tokens.textMuted }} />
                    <input
                      type="search"
                      value={convSearch}
                      onChange={(e) => setConvSearch(e.target.value)}
                      placeholder="Filtrar conversas…"
                      className="w-full text-xs outline-none bg-transparent"
                    />
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-2 space-y-3">
                  {renderQueueGroup('Precisam de você', triagedQueues.needsAttention, 'sla')}
                  {renderQueueGroup('Com Agente IA', triagedQueues.withAi, 'ai')}
                  {renderQueueGroup('Em andamento', triagedQueues.active)}
                  {renderQueueGroup('Resolvidas', triagedQueues.resolved)}
                </div>
              </section>

              {/* Main Conversation Canvas (With Sticky Translucent Header & Floating Translucent Composer) */}
              {selectedConv && (
                <section className="flex-1 min-w-0 relative flex flex-col min-h-0 overflow-hidden">
                  {/* Sticky Frosted Header — messages slide calmly underneath on scroll! */}
                  <div
                    className={`absolute top-0 left-0 right-0 z-10 px-5 py-3 border-b flex items-center justify-between gap-3 ${frostClass}`}
                    style={{
                      backgroundColor: tokens.surfaceGlassStrong,
                      borderColor: tokens.border,
                    }}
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
                          <h3 className="text-sm font-semibold truncate">
                            {selectedConv.contactName}
                          </h3>
                          <button
                            type="button"
                            onClick={() => handleCycleStage(selectedConv.id)}
                            title="Clique para avançar a etapa do funil sem sair do chat"
                            className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full cursor-pointer v2-press"
                            style={{ backgroundColor: tokens.accentSoft, color: tokens.accentSoftText }}
                          >
                            {selectedConv.stage}
                            <ChevronRight className="h-3 w-3" />
                          </button>
                        </div>
                        <div className="text-xs truncate" style={{ color: tokens.textMuted }}>
                          {selectedConv.company} · {selectedConv.channel}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 flex-shrink-0">
                      <button
                        type="button"
                        onClick={() => handleResolveConversation(selectedConv.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium cursor-pointer v2-press"
                        style={{
                          backgroundColor:
                            selectedConv.status === 'resolved' ? tokens.successSoft : tokens.surface,
                          borderColor:
                            selectedConv.status === 'resolved' ? tokens.success : tokens.border,
                          color:
                            selectedConv.status === 'resolved' ? tokens.success : tokens.text,
                        }}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {selectedConv.status === 'resolved' ? 'Reabrir' : 'Resolver'}
                      </button>

                      <button
                        type="button"
                        onClick={() => setDrawerOpen((o) => !o)}
                        title="Raio-X do Cliente"
                        className="p-2 rounded-xl border cursor-pointer v2-press"
                        style={{
                          backgroundColor: tokens.surface,
                          borderColor: tokens.border,
                          color: tokens.textMuted,
                        }}
                      >
                        {drawerOpen ? (
                          <PanelRightClose className="h-4 w-4" />
                        ) : (
                          <PanelRightOpen className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Scrollable Messages Feed (padding-top for sticky frosted header, padding-bottom for floating composer) */}
                  <div
                    key={selectedConv.id}
                    className="flex-1 overflow-y-auto px-6 pt-20 pb-40 space-y-3.5 v2-anim-view"
                    style={{ backgroundColor: tokens.surface }}
                  >
                    {/* Calm AI Handoff Banner when an AI Agent is currently handling this conversation */}
                    {selectedConv.handledByAi && (
                      <div
                        className="p-3.5 rounded-2xl border flex flex-wrap items-center justify-between gap-3 v2-anim-bubble"
                        style={{
                          backgroundColor: tokens.primarySoft,
                          borderColor: tokens.borderStrong,
                        }}
                      >
                        <div className="flex items-center gap-2.5">
                          <Bot className="h-4 w-4" style={{ color: tokens.primarySoftText }} />
                          <div className="text-xs">
                            <strong style={{ color: tokens.text }}>
                              {selectedConv.aiAgentName || 'Agente IA'}
                            </strong>{' '}
                            <span style={{ color: tokens.textMuted }}>
                              está respondendo automaticamente esta conversa.
                            </span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleTakeOverFromAi(selectedConv.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer v2-press"
                          style={{ backgroundColor: tokens.primary, color: tokens.primaryFg }}
                        >
                          <Hand className="h-3.5 w-3.5" />
                          Assumir conversa
                        </button>
                      </div>
                    )}

                    {selectedConv.messages.map((msg) => {
                      const isAgent = msg.sender === 'agent';
                      const isNote = msg.sender === 'note';
                      return (
                        <div
                          key={msg.id}
                          className={`flex v2-anim-bubble ${isAgent ? 'justify-end' : 'justify-start'}`}
                        >
                          <div
                            className="max-w-[74%] rounded-2xl px-4 py-2.5 border"
                            style={{
                              backgroundColor: isNote
                                ? tokens.warningSoft
                                : isAgent
                                  ? tokens.primary
                                  : tokens.surfaceSubtle,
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
                            <div
                              className="text-[10px] mt-1.5 text-right v2-tabular"
                              style={{ opacity: isAgent ? 0.78 : 0.58 }}
                            >
                              {msg.time}
                            </div>
                          </div>
                        </div>
                      );
                    })}

                    {isTypingReply && (
                      <div className="flex justify-start v2-anim-bubble">
                        <div
                          className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl border"
                          style={{ backgroundColor: tokens.surfaceSubtle, borderColor: tokens.border }}
                        >
                          <span className="h-1.5 w-1.5 rounded-full v2-typing-dot" style={{ backgroundColor: tokens.textMuted }} />
                          <span className="h-1.5 w-1.5 rounded-full v2-typing-dot" style={{ backgroundColor: tokens.textMuted }} />
                          <span className="h-1.5 w-1.5 rounded-full v2-typing-dot" style={{ backgroundColor: tokens.textMuted }} />
                        </div>
                      </div>
                    )}
                    <div ref={messagesEndRef} />
                  </div>

                  {/* Floating Frosted Composer with 1-Click Quick Replies (`/atalhos`) */}
                  <form
                    onSubmit={handleSendMessage}
                    className="absolute bottom-4 left-5 right-5 z-10"
                  >
                    <div
                      className={`rounded-2xl border p-2.5 v2-morph ${frostClass} ${stageShadow}`}
                      style={{
                        backgroundColor:
                          composerMode === 'note' ? tokens.warningSoft : tokens.surfaceGlassStrong,
                        borderColor: composerMode === 'note' ? tokens.warning : tokens.borderStrong,
                      }}
                    >
                      {/* Top row: Mode + 1-click Quick Replies */}
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-2 px-1">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setComposerMode('reply')}
                            className="px-2 py-0.5 rounded-md text-[11px] font-medium cursor-pointer v2-press"
                            style={{
                              backgroundColor:
                                composerMode === 'reply' ? tokens.surface : 'transparent',
                              color: composerMode === 'reply' ? tokens.text : tokens.textMuted,
                            }}
                          >
                            Responder
                          </button>
                          <button
                            type="button"
                            onClick={() => setComposerMode('note')}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium cursor-pointer v2-press"
                            style={{
                              backgroundColor:
                                composerMode === 'note' ? tokens.surface : 'transparent',
                              color: composerMode === 'note' ? tokens.warning : tokens.textMuted,
                            }}
                          >
                            <Lock className="h-3 w-3" />
                            Nota interna
                          </button>
                        </div>

                        <div className="flex items-center gap-1 overflow-x-auto">
                          {QUICK_REPLIES.map((qr) => (
                            <button
                              key={qr.cmd}
                              type="button"
                              onClick={() => setDraftText(qr.text)}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[10px] font-medium cursor-pointer v2-press"
                              style={{
                                backgroundColor: tokens.surface,
                                borderColor: tokens.border,
                                color: tokens.textMuted,
                              }}
                            >
                              <Zap className="h-2.5 w-2.5" style={{ color: tokens.accent }} />
                              {qr.cmd}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 px-1">
                        <input
                          type="text"
                          value={draftText}
                          onChange={(e) => setDraftText(e.target.value)}
                          placeholder={
                            composerMode === 'note'
                              ? 'Nota privada visível apenas para sua equipe…'
                              : `Escreva para ${selectedConv.contactName} ou clique num atalho acima…`
                          }
                          className="flex-1 text-sm py-1.5 outline-none bg-transparent"
                        />
                        <button
                          type="submit"
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer v2-press"
                          style={{
                            backgroundColor:
                              composerMode === 'note' ? tokens.warning : tokens.primary,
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

              {/* Right Customer X-Ray Drawer */}
              {drawerOpen && selectedConv && (
                <aside
                  className="w-[274px] flex-shrink-0 border-l p-4 overflow-y-auto space-y-5 v2-anim-drawer"
                  style={{
                    backgroundColor: tokens.surfaceSubtle,
                    borderColor: tokens.border,
                  }}
                >
                  <div>
                    <div className="text-[10px] font-semibold uppercase tracking-wider mb-3" style={{ color: tokens.textMuted }}>
                      Raio-X do Cliente
                    </div>
                    <div className="space-y-2 text-xs">
                      <div className="flex items-center gap-2.5">
                        <Building2 className="h-3.5 w-3.5 flex-shrink-0" style={{ color: tokens.textMuted }} />
                        <span className="font-medium">{selectedConv.company}</span>
                      </div>
                      <div className="flex items-center gap-2.5 v2-tabular" style={{ color: tokens.textMuted }}>
                        <Phone className="h-3.5 w-3.5 flex-shrink-0" />
                        <span>{selectedConv.phone}</span>
                      </div>
                      <div className="flex items-center gap-2.5" style={{ color: tokens.textMuted }}>
                        <Mail className="h-3.5 w-3.5 flex-shrink-0" />
                        <span className="truncate">{selectedConv.email}</span>
                      </div>
                    </div>
                  </div>

                  <div
                    className="p-3.5 rounded-2xl border space-y-2.5"
                    style={{ backgroundColor: tokens.surface, borderColor: tokens.border }}
                  >
                    <div className="flex items-center justify-between text-[11px]" style={{ color: tokens.textMuted }}>
                      <span>Oportunidade</span>
                      <span className="font-semibold" style={{ color: tokens.accentSoftText }}>
                        {selectedConv.stage}
                      </span>
                    </div>
                    <div className="text-xl font-semibold tracking-tight v2-tabular">
                      {formatBRL(selectedConv.dealValue)}
                    </div>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleCycleStage(selectedConv.id)}
                        className="flex-1 py-1.5 rounded-lg text-[11px] font-semibold cursor-pointer v2-press"
                        style={{ backgroundColor: tokens.primarySoft, color: tokens.primarySoftText }}
                      >
                        Avançar etapa
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveModule('pipelines')}
                        className="px-2.5 py-1.5 rounded-lg border text-[11px] font-medium cursor-pointer v2-press"
                        style={{ borderColor: tokens.border, color: tokens.textMuted }}
                      >
                        Kanban
                      </button>
                    </div>
                  </div>

                  <div>
                    <div className="text-[10px] font-semibold uppercase tracking-wider mb-2" style={{ color: tokens.textMuted }}>
                      Etiquetas
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedConv.tags.map((t) => (
                        <span
                          key={t}
                          className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-md border"
                          style={{
                            backgroundColor: t === 'VIP' ? tokens.accentSoft : tokens.surface,
                            color: t === 'VIP' ? tokens.accentSoftText : tokens.text,
                            borderColor: t === 'VIP' ? 'transparent' : tokens.border,
                          }}
                        >
                          <Tag className="h-2.5 w-2.5" />
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                </aside>
              )}
            </div>
          )}

          {/* ════════════════════════════════════════════════════════════════════
              VIEW 3: PIPELINES (AIRY KANBAN)
             ════════════════════════════════════════════════════════════════════ */}
          {activeModule === 'pipelines' && (
            <div className="flex-1 min-h-0 flex flex-col overflow-hidden v2-anim-view">
              <div className="px-6 py-4 border-b flex items-center justify-between" style={{ borderColor: tokens.border }}>
                <div>
                  <h2 className="text-lg font-semibold tracking-tight">Pipeline Comercial</h2>
                  <p className="text-xs mt-0.5" style={{ color: tokens.textMuted }}>
                    Colunas limpas com respiro e totais em tempo real.
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-[11px]" style={{ color: tokens.textMuted }}>
                    Total no funil
                  </div>
                  <div className="text-lg font-semibold v2-tabular">
                    {formatBRL(deals.reduce((s, d) => s + d.value, 0))}
                  </div>
                </div>
              </div>

              <div className="flex-1 overflow-x-auto overflow-y-hidden p-5">
                <div className="h-full flex gap-4 min-w-max">
                  {PIPELINE_STAGES.map((stage) => {
                    const stageDeals = deals.filter((d) => d.stageId === stage.id);
                    const total = stageDeals.reduce((s, d) => s + d.value, 0);
                    return (
                      <div
                        key={stage.id}
                        className="w-[280px] flex flex-col rounded-2xl border overflow-hidden"
                        style={{ backgroundColor: tokens.surfaceSubtle, borderColor: tokens.border }}
                      >
                        <div className="px-4 py-3 border-b flex items-center justify-between" style={{ borderColor: tokens.border }}>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold">{stage.label}</span>
                            <span
                              className="text-[11px] px-1.5 py-0.5 rounded-md v2-tabular"
                              style={{ backgroundColor: tokens.surface, color: tokens.textMuted }}
                            >
                              {stageDeals.length}
                            </span>
                          </div>
                          <span className="text-xs font-medium v2-tabular" style={{ color: tokens.textMuted }}>
                            {formatBRL(total)}
                          </span>
                        </div>
                        <div className="flex-1 overflow-y-auto p-2.5 space-y-2.5">
                          {stageDeals.map((deal) => (
                            <div
                              key={deal.id}
                              className="p-3.5 rounded-xl border v2-anim-bubble v2-morph"
                              style={{
                                backgroundColor: tokens.surface,
                                borderColor:
                                  recentlyMovedDealId === deal.id ? tokens.accent : tokens.border,
                              }}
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
                              <div className="flex items-center justify-between mt-3 pt-2.5 border-t" style={{ borderColor: tokens.border }}>
                                <span className="text-sm font-semibold v2-tabular">{formatBRL(deal.value)}</span>
                                <button
                                  type="button"
                                  onClick={() => handleAdvanceDeal(deal.id)}
                                  className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-1 rounded-lg cursor-pointer v2-press"
                                  style={{ backgroundColor: tokens.primarySoft, color: tokens.primarySoftText }}
                                >
                                  Avançar
                                  <ArrowRight className="h-3 w-3" />
                                </button>
                              </div>
                            </div>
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
              VIEW 4: ATELIÊ DE MARCA WHITE-LABEL (`ui_themes` STUDIO)
             ════════════════════════════════════════════════════════════════════ */}
          {activeModule === 'appearance' && (
            <div className="flex-1 min-h-0 overflow-y-auto p-6 space-y-6 v2-anim-view">
              <div className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b" style={{ borderColor: tokens.border }}>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-2xl font-normal v2-editorial-serif">Ateliê de Marca</h2>
                    {hasUnsavedChanges && (
                      <span
                        className="text-[11px] font-medium px-2.5 py-0.5 rounded-full"
                        style={{ backgroundColor: tokens.warningSoft, color: tokens.warning }}
                      >
                        Alterações não salvas
                      </span>
                    )}
                  </div>
                  <p className="text-xs mt-1" style={{ color: tokens.textMuted }}>
                    Tabela <code className="font-mono">ui_themes</code> — escolha um preset visual ou ajuste suas 3 cores (Primária, Secundária e Destaque) com garantia automática de contraste.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleSaveTheme}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer v2-press"
                  style={{ backgroundColor: tokens.primary, color: tokens.primaryFg }}
                >
                  <Check className="h-3.5 w-3.5" />
                  Salvar identidade
                </button>
              </div>

              {/* 10 Visual Mini-UI Preset Cards */}
              <div>
                <div className="text-xs font-semibold mb-3">
                  Presets prontos ({presets.length} temas curados)
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                  {presets.map((preset) => {
                    const active = preset.id === activePresetId;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => applyPreset(preset)}
                        className="p-2.5 rounded-2xl border text-left cursor-pointer v2-press space-y-2"
                        style={{
                          backgroundColor: active ? tokens.primarySoft : tokens.surfaceSubtle,
                          borderColor: active ? tokens.primary : tokens.border,
                        }}
                      >
                        {/* Real miniature UI preview inside every preset card! */}
                        <div
                          className="h-14 rounded-xl overflow-hidden flex border"
                          style={{ backgroundColor: preset.secondaryColor, borderColor: 'rgba(0,0,0,0.08)' }}
                        >
                          <div
                            className="w-6 h-full p-1 flex flex-col gap-1"
                            style={{ backgroundColor: preset.primaryColor }}
                          >
                            <span className="h-1.5 w-full rounded-full" style={{ backgroundColor: preset.accentColor }} />
                            <span className="h-1 w-3 rounded-full bg-white/40" />
                            <span className="h-1 w-3 rounded-full bg-white/25" />
                          </div>
                          <div className="flex-1 p-1.5 bg-white/90 flex flex-col justify-between">
                            <div className="h-1.5 w-10 rounded bg-black/15" />
                            <div className="flex items-center justify-between">
                              <span className="h-2.5 w-8 rounded" style={{ backgroundColor: preset.primaryColor }} />
                              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: preset.accentColor }} />
                            </div>
                          </div>
                        </div>
                        <div className="text-xs font-semibold truncate">{preset.name}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Editor + Live Preview */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 space-y-4">
                  {/* 3 Core Colors */}
                  <div
                    className="p-4 rounded-2xl border space-y-3"
                    style={{ backgroundColor: tokens.surfaceSubtle, borderColor: tokens.border }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold">3 Cores do Banco (ui_themes)</span>
                      <span
                        className="text-[11px] font-medium px-2 py-0.5 rounded-full v2-tabular"
                        style={{
                          backgroundColor:
                            tokens.contrast.primaryButton >= 4.5 ? tokens.successSoft : tokens.warningSoft,
                          color: tokens.contrast.primaryButton >= 4.5 ? tokens.success : tokens.warning,
                        }}
                      >
                        WCAG {tokens.contrast.primaryButton}:1 ·{' '}
                        {tokens.contrast.primaryButton >= 7 ? 'AAA ✓' : 'AA ✓'}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {(
                        [
                          { label: 'Primária', value: primaryColor, set: setPrimaryColor },
                          { label: 'Secundária', value: secondaryColor, set: setSecondaryColor },
                          { label: 'Destaque', value: accentColor, set: setAccentColor },
                        ] as const
                      ).map((c) => (
                        <label
                          key={c.label}
                          className="p-3 rounded-xl border flex items-center justify-between cursor-pointer"
                          style={{ backgroundColor: tokens.surface, borderColor: tokens.border }}
                        >
                          <div>
                            <div className="text-xs font-semibold">{c.label}</div>
                            <div className="text-[11px] font-mono v2-tabular" style={{ color: tokens.textMuted }}>
                              {c.value}
                            </div>
                          </div>
                          <input
                            type="color"
                            value={c.value}
                            onChange={(e) => {
                              c.set(e.target.value.toUpperCase());
                              setHasUnsavedChanges(true);
                            }}
                            className="h-8 w-8 rounded-lg cursor-pointer border-0 bg-transparent"
                          />
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Brand Name, New Preset & Upload Slots */}
                  <div
                    className="p-4 rounded-2xl border space-y-4"
                    style={{ backgroundColor: tokens.surfaceSubtle, borderColor: tokens.border }}
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-medium mb-1" style={{ color: tokens.textMuted }}>
                          Nome da Marca (aba e sidebar)
                        </label>
                        <input
                          type="text"
                          value={brandName}
                          onChange={(e) => {
                            setBrandName(e.target.value);
                            setHasUnsavedChanges(true);
                          }}
                          className="w-full px-3 py-2 rounded-xl border text-xs outline-none"
                          style={{ backgroundColor: tokens.surface, borderColor: tokens.borderStrong }}
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium mb-1" style={{ color: tokens.textMuted }}>
                          Salvar cópia como novo preset
                        </label>
                        <div className="flex gap-1.5">
                          <input
                            type="text"
                            value={newPresetName}
                            onChange={(e) => setNewPresetName(e.target.value)}
                            placeholder="Ex.: Cliente Clínica Vida"
                            className="flex-1 px-3 py-2 rounded-xl border text-xs outline-none"
                            style={{ backgroundColor: tokens.surface, borderColor: tokens.borderStrong }}
                          />
                          <button
                            type="button"
                            onClick={handleSaveTheme}
                            className="px-3 rounded-xl border cursor-pointer v2-press"
                            style={{ backgroundColor: tokens.surface, borderColor: tokens.borderStrong }}
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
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
                          className="p-3 rounded-xl border border-dashed flex flex-col items-center justify-center gap-1.5 cursor-pointer v2-press"
                          style={{
                            backgroundColor: tokens.surface,
                            borderColor: slot.url ? tokens.primary : tokens.borderStrong,
                          }}
                        >
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => handleImageUpload(e, slot.set)}
                          />
                          {slot.url ? (
                            <img src={slot.url} alt={slot.label} className="h-7 w-full object-contain" />
                          ) : (
                            <Upload className="h-4 w-4" style={{ color: tokens.textMuted }} />
                          )}
                          <span className="text-[11px] font-medium">{slot.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Right Live Login & Tab Preview */}
                <div className="lg:col-span-5 space-y-4">
                  <div
                    className="p-4 rounded-2xl border space-y-3"
                    style={{ backgroundColor: tokens.surfaceSubtle, borderColor: tokens.border }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold">Prévia da Tela de Login</span>
                      <div className="flex gap-1">
                        {(['editorial', 'split', 'minimal'] as LoginVisualStyle[]).map((st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() => setLoginStyle(st)}
                            className="px-2 py-0.5 rounded-md text-[10px] font-medium capitalize cursor-pointer"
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
                      className="h-56 rounded-2xl border overflow-hidden flex"
                      style={{ backgroundColor: tokens.canvas, borderColor: tokens.border }}
                    >
                      {loginStyle !== 'minimal' && (
                        <div
                          className="w-2/5 p-4 flex flex-col justify-between relative"
                          style={{
                            backgroundColor: tokens.primary,
                            color: tokens.primaryFg,
                            backgroundImage: loginBgUrl ? `url(${loginBgUrl})` : undefined,
                            backgroundSize: 'cover',
                            backgroundPosition: 'center',
                          }}
                        >
                          {loginBgUrl && <div className="absolute inset-0 bg-black/45" />}
                          <div className="relative z-10 text-[10px] uppercase tracking-widest opacity-80">
                            {brandName}
                          </div>
                          <div className="relative z-10">
                            <div className="text-sm leading-snug v2-editorial-serif">
                              Relacionamento humano, no ritmo da sua equipe.
                            </div>
                            <div className="h-1 w-8 rounded-full mt-2" style={{ backgroundColor: tokens.accent }} />
                          </div>
                        </div>
                      )}
                      <div className="flex-1 p-5 flex flex-col justify-center gap-2.5" style={{ backgroundColor: tokens.surface }}>
                        <BrandMark variant={logoMark} color={tokens.primary} accent={tokens.accent} customUrl={activeLogoUrl} size={20} />
                        <div className="text-xs font-semibold">Entrar em {brandName}</div>
                        <div className="h-7 rounded-lg border px-2.5 flex items-center text-[10px]" style={{ borderColor: tokens.border, color: tokens.textMuted }}>
                          camila@empresa.com.br
                        </div>
                        <div className="h-7 rounded-lg border px-2.5 flex items-center text-[10px]" style={{ borderColor: tokens.border, color: tokens.textMuted }}>
                          ••••••••••
                        </div>
                        <div className="h-8 rounded-lg flex items-center justify-center text-[11px] font-semibold mt-1" style={{ backgroundColor: tokens.primary, color: tokens.primaryFg }}>
                          Entrar no workspace
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Browser Tab Preview */}
                  <div
                    className="p-3.5 rounded-2xl border flex items-center justify-between"
                    style={{ backgroundColor: tokens.surfaceSubtle, borderColor: tokens.border }}
                  >
                    <span className="text-[11px] font-medium" style={{ color: tokens.textMuted }}>
                      Aba do navegador
                    </span>
                    <div
                      className="inline-flex items-center gap-2 px-3 py-1 rounded-lg border text-xs"
                      style={{ backgroundColor: tokens.surface, borderColor: tokens.border }}
                    >
                      {faviconUrl ? (
                        <img src={faviconUrl} alt="Favicon" className="h-3.5 w-3.5 object-contain" />
                      ) : (
                        <BrandMark variant={logoMark} color={tokens.primary} accent={tokens.accent} size={14} />
                      )}
                      <span className="font-medium truncate max-w-[140px]">{brandName}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ════════════════════════════════════════════════════════════════════
              VIEW 5: CONTATOS / AGENTES IA / JORNADAS / CANAIS / OUTROS
             ════════════════════════════════════════════════════════════════════ */}
          {(activeModule === 'contacts' ||
            activeModule === 'agents' ||
            activeModule === 'journeys' ||
            activeModule === 'campaigns' ||
            activeModule === 'channels' ||
            activeModule === 'team' ||
            activeModule === 'labels') && (
            <div className="flex-1 min-h-0 overflow-y-auto p-6 space-y-5 v2-anim-view">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b" style={{ borderColor: tokens.border }}>
                <div>
                  <h2 className="text-xl font-normal v2-editorial-serif capitalize">
                    {activeModule === 'contacts'
                      ? 'Contatos & Empresas'
                      : activeModule === 'agents'
                        ? 'Agentes de IA'
                        : activeModule === 'journeys'
                          ? 'Jornadas & Automações'
                          : activeModule === 'channels'
                            ? 'Canais Conectados'
                            : activeModule === 'campaigns'
                              ? 'Campanhas'
                              : activeModule === 'team'
                                ? 'Equipe & Permissões'
                                : 'Etiquetas & Procedimentos'}
                  </h2>
                  <p className="text-xs mt-0.5" style={{ color: tokens.textMuted }}>
                    Mesma linguagem editorial calma e legível em todos os módulos do CRM.
                  </p>
                </div>

                {activeModule === 'contacts' && (
                  <div
                    className="flex items-center gap-2 px-3 py-1.5 rounded-xl border w-64"
                    style={{ backgroundColor: tokens.surfaceSubtle, borderColor: tokens.border }}
                  >
                    <Search className="h-3.5 w-3.5" style={{ color: tokens.textMuted }} />
                    <input
                      type="search"
                      value={contactSearch}
                      onChange={(e) => setContactSearch(e.target.value)}
                      placeholder="Buscar contato…"
                      className="w-full text-xs outline-none bg-transparent"
                    />
                  </div>
                )}
              </div>

              {activeModule === 'contacts' && (
                <div className="divide-y" style={{ borderColor: tokens.border }}>
                  {conversations
                    .filter((c) =>
                      contactSearch.trim()
                        ? `${c.contactName} ${c.company}`.toLowerCase().includes(contactSearch.toLowerCase())
                        : true,
                    )
                    .map((c) => (
                      <div key={c.id} className="py-3.5 flex flex-wrap items-center justify-between gap-3">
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
                        <span className="text-xs v2-tabular" style={{ color: tokens.textMuted }}>
                          {c.phone}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            handleSelectConversation(c.id);
                            setActiveModule('conversations');
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium cursor-pointer v2-press"
                          style={{ backgroundColor: tokens.surfaceSubtle, borderColor: tokens.border }}
                        >
                          <MessageSquare className="h-3.5 w-3.5" />
                          Conversar
                        </button>
                      </div>
                    ))}
                </div>
              )}

              {activeModule === 'agents' && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {agents.map((ag) => (
                    <div
                      key={ag.id}
                      className="p-4 rounded-2xl border space-y-3"
                      style={{ backgroundColor: tokens.surfaceSubtle, borderColor: tokens.border }}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-sm font-semibold">{ag.name}</div>
                          <div className="text-[11px]" style={{ color: tokens.textMuted }}>
                            {ag.channel}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setAgents((prev) =>
                              prev.map((a) => (a.id === ag.id ? { ...a, active: !a.active } : a)),
                            )
                          }
                          className="px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer v2-press"
                          style={{
                            backgroundColor: ag.active ? tokens.successSoft : tokens.surface,
                            color: ag.active ? tokens.success : tokens.textMuted,
                          }}
                        >
                          {ag.active ? 'Ativo' : 'Pausado'}
                        </button>
                      </div>
                      <p className="text-xs leading-relaxed" style={{ color: tokens.textMuted }}>
                        {ag.role}
                      </p>
                      <div className="pt-2.5 border-t flex justify-between text-xs v2-tabular" style={{ borderColor: tokens.border }}>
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
                      className="p-4 rounded-2xl border flex items-center justify-between gap-3"
                      style={{ backgroundColor: tokens.surfaceSubtle, borderColor: tokens.border }}
                    >
                      <div>
                        <div className="text-sm font-semibold">{jn.name}</div>
                        <div className="text-xs mt-0.5" style={{ color: tokens.textMuted }}>
                          {jn.trigger} · <span className="v2-tabular">{jn.runsWeek} execuções/semana</span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setJourneys((prev) =>
                            prev.map((j) => (j.id === jn.id ? { ...j, active: !j.active } : j)),
                          )
                        }
                        className="px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer v2-press"
                        style={{
                          backgroundColor: jn.active ? tokens.primary : tokens.surface,
                          color: jn.active ? tokens.primaryFg : tokens.textMuted,
                        }}
                      >
                        {jn.active ? 'Rodando' : 'Ativar'}
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {activeModule === 'channels' && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {INITIAL_CHANNELS.map((ch) => (
                    <div
                      key={ch.id}
                      className="p-4 rounded-2xl border space-y-2"
                      style={{ backgroundColor: tokens.surfaceSubtle, borderColor: tokens.border }}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium" style={{ color: tokens.textMuted }}>
                          {ch.provider}
                        </span>
                        <span
                          className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
                          style={{
                            backgroundColor:
                              ch.status === 'connected' ? tokens.successSoft : tokens.warningSoft,
                            color: ch.status === 'connected' ? tokens.success : tokens.warning,
                          }}
                        >
                          {ch.status === 'connected' ? 'Conectado' : 'Atenção'}
                        </span>
                      </div>
                      <div className="text-sm font-semibold">{ch.name}</div>
                      <div className="text-xs v2-tabular" style={{ color: tokens.textMuted }}>
                        {ch.identifier} · {ch.messagesToday} msgs hoje
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {(activeModule === 'campaigns' || activeModule === 'team' || activeModule === 'labels') && (
                <div
                  className="p-8 rounded-2xl border text-center space-y-2"
                  style={{ backgroundColor: tokens.surfaceSubtle, borderColor: tokens.border }}
                >
                  <div className="text-sm font-semibold">Módulo integrado à arquitetura de 2 planos</div>
                  <p className="text-xs max-w-md mx-auto" style={{ color: tokens.textMuted }}>
                    Todas as telas administrativas e operacionais herdam automaticamente a paleta ativa da tabela <code className="font-mono">ui_themes</code>.
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveModule('appearance')}
                    className="mt-2 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer v2-press"
                    style={{ backgroundColor: tokens.primary, color: tokens.primaryFg }}
                  >
                    <Palette className="h-3.5 w-3.5" />
                    Abrir Ateliê de Marca
                  </button>
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* ─── FORGIVING UNDO TOAST (Don Norman Reversibility) ─── */}
      {toast && (
        <div
          className={`fixed bottom-5 left-1/2 z-40 flex items-center gap-3 px-4 py-2.5 rounded-full border text-xs font-medium v2-anim-toast ${frostClass} ${stageShadow}`}
          style={{
            backgroundColor: tokens.surfaceGlassStrong,
            borderColor: tokens.borderStrong,
            color: tokens.text,
          }}
        >
          <Check className="h-3.5 w-3.5" style={{ color: tokens.success }} />
          <span>{toast.message}</span>
          {toast.undo && (
            <button
              type="button"
              onClick={() => {
                toast.undo?.();
                setToast(null);
              }}
              className="inline-flex items-center gap-1 font-semibold underline cursor-pointer ml-1"
              style={{ color: tokens.primarySoftText }}
            >
              <RotateCcw className="h-3 w-3" />
              Desfazer
            </button>
          )}
        </div>
      )}

      {/* ─── COMMAND PALETTE (⌘K) ─── */}
      {commandOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center pt-[14vh] px-4"
          style={{ backgroundColor: 'rgba(12, 16, 14, 0.36)' }}
          onClick={() => setCommandOpen(false)}
        >
          <div
            className={`w-full max-w-md rounded-2xl border overflow-hidden v2-anim-bubble ${frostClass} ${stageShadow}`}
            style={{ backgroundColor: tokens.surfaceGlassStrong, borderColor: tokens.borderStrong }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2.5 px-4 py-3 border-b" style={{ borderColor: tokens.border }}>
              <Command className="h-4 w-4" style={{ color: tokens.textMuted }} />
              <input
                type="text"
                autoFocus
                value={commandQuery}
                onChange={(e) => setCommandQuery(e.target.value)}
                placeholder="Ir para módulo ou trocar identidade visual…"
                className="flex-1 text-sm outline-none bg-transparent"
              />
              <button
                type="button"
                onClick={() => setCommandOpen(false)}
                className="p-1 rounded-md cursor-pointer"
                style={{ color: tokens.textMuted }}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="max-h-72 overflow-y-auto p-2 space-y-0.5">
              {[
                { label: 'Ir para Hoje (Resumo da manhã)', hint: 'Início', run: () => setActiveModule('today') },
                { label: 'Ir para Conversas (Fila triada)', hint: 'Chat', run: () => setActiveModule('conversations') },
                { label: 'Ir para Pipeline Comercial', hint: 'Funil', run: () => setActiveModule('pipelines') },
                { label: 'Abrir Ateliê de Marca (ui_themes)', hint: 'White-Label', run: () => setActiveModule('appearance') },
                { label: 'Sidebar em Tinta da Marca', hint: 'Estilo', run: () => setSidebarTone('brand-ink') },
                { label: 'Sidebar em Vidro Translúcido', hint: 'Estilo', run: () => setSidebarTone('frosted') },
                ...presets.map((p) => ({
                  label: `Aplicar tema "${p.name}"`,
                  hint: p.primaryColor,
                  run: () => applyPreset(p),
                })),
              ]
                .filter((a) => a.label.toLowerCase().includes(commandQuery.toLowerCase()))
                .map((act) => (
                  <button
                    key={act.label}
                    type="button"
                    onClick={() => {
                      act.run();
                      setCommandOpen(false);
                      setCommandQuery('');
                    }}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs text-left cursor-pointer v2-press"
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
