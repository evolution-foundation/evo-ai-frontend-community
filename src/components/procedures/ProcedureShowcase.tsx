import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import {
  ArrowRight,
  BookOpenCheck,
  CalendarClock,
  Check,
  ChevronDown,
  Clock,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Globe2,
  Image as ImageIcon,
  Link as LinkIcon,
  ListOrdered,
  MoreHorizontal,
  Paperclip,
  RotateCcw,
  Sparkles,
  X,
  type LucideIcon,
} from 'lucide-react';

import type {
  Procedure,
  ProcedureAttachment,
  ProcedureBlock,
  ProcedureStatus,
  ProcedureTargetType,
  ProcedureUsageMode,
  ProcedureVisibilityScope,
} from '@/types/procedures';
import {
  getAttachmentName,
  getAttachmentPreviewUrl,
  getAttachmentUrl,
  isImageAttachment,
} from '@/utils/procedureAttachments';
import {
  estimateReadingMinutes,
  formatFileSize,
  formatRelativeDate,
  getUrlHost,
  groupProcedureSteps,
  type ProcedureStep,
} from '@/utils/procedureSteps';

export type ProcedureShowcaseAction = {
  key: string;
  label: string;
  icon: LucideIcon;
  onClick: () => void;
  disabled?: boolean;
  title?: string;
  /** primary: destaque dourado; secondary: botao translucido; danger: acao destrutiva */
  tone?: 'primary' | 'secondary' | 'danger';
  /** main: botao visivel no hero; menu: dentro do menu "mais acoes" */
  placement?: 'main' | 'menu';
};

export type ProcedureShowcaseShare = {
  url?: string;
  message?: string;
  copyLabel?: string;
  copyDisabled?: boolean;
  onCopy?: () => void;
};

type ProcedureShowcaseProps = {
  procedure: Procedure;
  variant: 'internal' | 'public';
  actions?: ProcedureShowcaseAction[];
  share?: ProcedureShowcaseShare | null;
};

type ImagePreview = { url: string; title: string };

const usageModeLabels: Record<ProcedureUsageMode, string> = {
  internal: 'Uso interno',
  customer: 'Para o cliente',
  both: 'Interno e cliente',
};

const statusLabels: Record<ProcedureStatus, string> = {
  draft: 'Rascunho',
  published: 'Publicado',
  archived: 'Arquivado',
};

const scopeLabels: Record<ProcedureVisibilityScope, string> = {
  all: 'Todos os atendentes',
  team: 'Time',
  inbox: 'Canal',
  public_link: 'Link publico',
};

const targetLabels: Record<ProcedureTargetType, string> = {
  label: 'Etiquetas',
  product: 'Produtos',
  inbox: 'Canais',
  pipeline_stage: 'Etapas do funil',
};

const MEDIA_TYPES = ['image', 'video', 'file', 'link', 'button'];

const heroStyle: CSSProperties = {
  background:
    'linear-gradient(135deg, var(--primary) 0%, color-mix(in srgb, var(--primary) 72%, #000) 100%)',
};

function getVideoEmbedUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, '');

    if (host === 'youtu.be') return `https://www.youtube.com/embed/${parsed.pathname.slice(1)}`;
    if (host.endsWith('youtube.com')) {
      const id = parsed.searchParams.get('v') || parsed.pathname.split('/shorts/')[1];
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }
    if (host.endsWith('vimeo.com')) {
      const id = parsed.pathname.split('/').filter(Boolean).pop();
      return id && /^\d+$/.test(id) ? `https://player.vimeo.com/video/${id}` : null;
    }
  } catch {
    return null;
  }
  return null;
}

function useChecklistProgress(procedureId: string) {
  const storageKey = `kaiabi:procedure-checklist:${procedureId}`;

  const load = useCallback((): Set<string> => {
    try {
      const raw = window.localStorage.getItem(storageKey);
      return new Set(raw ? (JSON.parse(raw) as string[]) : []);
    } catch {
      return new Set();
    }
  }, [storageKey]);

  const [checked, setChecked] = useState<Set<string>>(load);

  useEffect(() => {
    setChecked(load());
  }, [load]);

  const persist = (next: Set<string>) => {
    setChecked(next);
    try {
      if (next.size) window.localStorage.setItem(storageKey, JSON.stringify([...next]));
      else window.localStorage.removeItem(storageKey);
    } catch {
      // localStorage indisponivel (modo privado): mantem apenas em memoria
    }
  };

  const toggle = (blockId: string) => {
    const next = new Set(checked);
    if (next.has(blockId)) next.delete(blockId);
    else next.add(blockId);
    persist(next);
  };

  const reset = () => persist(new Set());

  return { checked, toggle, reset };
}

function ImagePreviewModal({ image, onClose }: { image: ImagePreview; onClose: () => void }) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={image.title}
      onClick={onClose}
    >
      <div
        className="flex max-h-[94vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl bg-neutral-950 shadow-2xl"
        onClick={event => event.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3">
          <p className="truncate text-sm font-medium text-white">{image.title}</p>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-2 text-white/70 hover:bg-white/10 hover:text-white"
            aria-label="Fechar imagem"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="min-h-0 flex-1 bg-black p-3">
          <img
            src={image.url}
            alt={image.title}
            className="mx-auto max-h-[82vh] w-auto max-w-full object-contain"
          />
        </div>
      </div>
    </div>
  );
}

function HeroActions({ actions }: { actions: ProcedureShowcaseAction[] }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const mainActions = actions.filter(action => action.placement !== 'menu');
  const menuActions = actions.filter(action => action.placement === 'menu');

  useEffect(() => {
    if (!menuOpen) return;
    const onClick = (event: MouseEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setMenuOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, [menuOpen]);

  if (!actions.length) return null;

  return (
    <div className="mt-8 flex flex-wrap items-center gap-2">
      {mainActions.map(({ key, label, icon: Icon, onClick, disabled, title, tone }) => (
        <button
          key={key}
          type="button"
          onClick={onClick}
          disabled={disabled}
          title={title}
          className={`inline-flex h-10 items-center gap-2 rounded-lg px-4 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
            tone === 'primary'
              ? 'bg-[var(--brand-accent)] text-[var(--brand-accent-foreground)] shadow-lg shadow-black/20 hover:brightness-110'
              : 'bg-primary-foreground/10 text-primary-foreground ring-1 ring-primary-foreground/25 hover:bg-primary-foreground/20'
          }`}
        >
          <Icon className="h-4 w-4" />
          {label}
        </button>
      ))}

      {menuActions.length > 0 && (
        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen(open => !open)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary-foreground/10 text-primary-foreground ring-1 ring-primary-foreground/25 transition hover:bg-primary-foreground/20"
            aria-label="Mais acoes"
            aria-expanded={menuOpen}
          >
            <MoreHorizontal className="h-5 w-5" />
          </button>
          {menuOpen && (
            <div className="absolute left-0 z-20 mt-2 w-48 overflow-hidden rounded-lg border border-border bg-popover py-1 text-popover-foreground shadow-xl">
              {menuActions.map(({ key, label, icon: Icon, onClick, disabled, tone }) => (
                <button
                  key={key}
                  type="button"
                  disabled={disabled}
                  onClick={() => {
                    setMenuOpen(false);
                    onClick();
                  }}
                  className={`flex w-full items-center gap-2 px-3 py-2 text-left text-sm transition hover:bg-muted disabled:opacity-50 ${
                    tone === 'danger' ? 'text-destructive' : ''
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function ShareCard({ share }: { share: ProcedureShowcaseShare }) {
  return (
    <div className="mt-6 flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 backdrop-blur @2xl:flex-row @2xl:items-center">
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--primary-soft)] text-[var(--primary-soft-text)]">
          <Globe2 className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-foreground">Pagina publica para o cliente</p>
          {share.url ? (
            <p className="mt-1 truncate font-mono text-xs text-muted-foreground">{share.url}</p>
          ) : (
            <p className="mt-1 text-sm text-muted-foreground">{share.message}</p>
          )}
        </div>
      </div>
      <div className="flex shrink-0 gap-2">
        {share.onCopy && (
          <button
            type="button"
            onClick={share.onCopy}
            disabled={share.copyDisabled}
            className="inline-flex h-9 items-center gap-2 rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Copy className="h-4 w-4" />
            {share.copyLabel || 'Copiar link'}
          </button>
        )}
        {share.url && (
          <a
            href={share.url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-border px-3 text-sm font-medium text-foreground transition hover:bg-muted"
          >
            <ExternalLink className="h-4 w-4" />
            Abrir
          </a>
        )}
      </div>
    </div>
  );
}

type BlockViewProps = {
  block: ProcedureBlock;
  isInternal: boolean;
  checked: boolean;
  onToggle: (blockId: string) => void;
  onPreview: (image: ImagePreview) => void;
};

function BlockView({ block, isInternal, checked, onToggle, onPreview }: BlockViewProps) {
  const text = block.text?.trim() || '';

  if (block.type === 'checklist') {
    if (!text && !isInternal) return null;
    return (
      <button
        type="button"
        onClick={() => onToggle(block.id)}
        aria-pressed={checked}
        className={`group flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-left transition ${
          checked
            ? 'border-[var(--success)]/30 bg-[var(--success)]/5'
            : 'border-border bg-background/60 hover:border-primary/40 hover:bg-[var(--primary-soft)]'
        }`}
      >
        <span
          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 transition ${
            checked
              ? 'border-[var(--success)] bg-[var(--success)] text-white'
              : 'border-input bg-background group-hover:border-primary'
          }`}
        >
          {checked && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
        </span>
        <span
          className={`text-[15px] leading-6 transition ${
            checked ? 'text-muted-foreground line-through' : 'text-foreground'
          }`}
        >
          {text || 'Item do checklist'}
        </span>
      </button>
    );
  }

  if (block.type === 'image' && block.url) {
    const title = block.label || text || 'Imagem do procedimento';
    return (
      <figure>
        <button
          type="button"
          onClick={() => onPreview({ url: block.url || '', title })}
          className="group block w-full overflow-hidden rounded-xl border border-border bg-muted shadow-sm transition hover:shadow-md"
        >
          <img
            src={block.url}
            alt={title}
            loading="lazy"
            className="max-h-[520px] w-full object-contain transition duration-300 group-hover:scale-[1.01]"
          />
        </button>
        {(block.label || text) && (
          <figcaption className="mt-2 text-center text-xs text-muted-foreground">{title}</figcaption>
        )}
      </figure>
    );
  }

  if (block.type === 'video' && block.url) {
    const embedUrl = getVideoEmbedUrl(block.url);
    return (
      <figure>
        <div className="aspect-video overflow-hidden rounded-xl border border-border bg-black shadow-sm">
          {embedUrl ? (
            <iframe
              src={embedUrl}
              title={block.label || text || 'Video do procedimento'}
              className="h-full w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <video src={block.url} controls className="h-full w-full object-contain" />
          )}
        </div>
        {(block.label || text) && (
          <figcaption className="mt-2 text-center text-xs text-muted-foreground">
            {block.label || text}
          </figcaption>
        )}
      </figure>
    );
  }

  if (block.type === 'button' && block.url) {
    return (
      <a
        href={block.url}
        target="_blank"
        rel="noreferrer"
        className="group inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-md transition hover:-translate-y-0.5 hover:shadow-lg"
      >
        {block.label || text || 'Abrir'}
        <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
      </a>
    );
  }

  if ((block.type === 'link' || block.type === 'file') && block.url) {
    const isFile = block.type === 'file';
    const Icon = isFile ? FileText : LinkIcon;
    return (
      <a
        href={block.url}
        target="_blank"
        rel="noreferrer"
        className="group flex items-center gap-3 rounded-xl border border-border bg-background/60 px-4 py-3 transition hover:border-primary/40 hover:bg-[var(--primary-soft)]"
      >
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent-soft-text)]">
          <Icon className="h-5 w-5" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold text-foreground">
            {block.label || text || (isFile ? 'Arquivo' : 'Link')}
          </span>
          <span className="block truncate text-xs text-muted-foreground">
            {getUrlHost(block.url)}
          </span>
        </span>
        {isFile ? (
          <Download className="h-4 w-4 text-muted-foreground transition group-hover:text-foreground" />
        ) : (
          <ExternalLink className="h-4 w-4 text-muted-foreground transition group-hover:text-foreground" />
        )}
      </a>
    );
  }

  if (MEDIA_TYPES.includes(block.type)) {
    if (!isInternal) return null;
    return (
      <div className="rounded-xl border border-dashed border-input bg-muted/60 px-4 py-3 text-sm text-muted-foreground">
        Bloco de {block.type} sem URL: {block.label || text || 'sem referencia'}
      </div>
    );
  }

  if (!text) {
    return isInternal ? (
      <p className="text-sm italic text-muted-foreground">Texto do procedimento vazio</p>
    ) : null;
  }

  return <p className="whitespace-pre-line text-[15px] leading-7 text-foreground/85">{text}</p>;
}

function AttachmentCard({
  attachment,
  onPreview,
}: {
  attachment: ProcedureAttachment;
  onPreview: (image: ImagePreview) => void;
}) {
  const url = getAttachmentUrl(attachment);
  const previewUrl = getAttachmentPreviewUrl(attachment);
  const name = getAttachmentName(attachment);
  const size = formatFileSize(attachment.file_size);

  if (isImageAttachment(attachment) && url) {
    return (
      <button
        type="button"
        onClick={() => onPreview({ url, title: name })}
        className="group overflow-hidden rounded-xl border border-border bg-card text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
      >
        <div className="aspect-video overflow-hidden bg-muted">
          <img
            src={previewUrl}
            alt={name}
            loading="lazy"
            onError={event => {
              if (event.currentTarget.src !== url) event.currentTarget.src = url;
            }}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        </div>
        <div className="flex items-center gap-2 px-3 py-2.5">
          <ImageIcon className="h-4 w-4 shrink-0 text-[var(--accent-soft-text)]" />
          <span className="min-w-0 flex-1 truncate text-sm text-foreground">{name}</span>
          {size && <span className="text-xs text-muted-foreground">{size}</span>}
        </div>
      </button>
    );
  }

  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className="group flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent-soft-text)]">
        <FileText className="h-5 w-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium text-foreground">{name}</span>
        {size && <span className="block text-xs text-muted-foreground">{size}</span>}
      </span>
      <Download className="h-4 w-4 text-muted-foreground transition group-hover:text-foreground" />
    </a>
  );
}

export default function ProcedureShowcase({
  procedure,
  variant,
  actions = [],
  share,
}: ProcedureShowcaseProps) {
  const isInternal = variant === 'internal';
  const structure = useMemo(
    () => groupProcedureSteps(procedure.content_blocks),
    [procedure.content_blocks],
  );
  const readingMinutes = useMemo(() => estimateReadingMinutes(procedure), [procedure]);
  const { checked, toggle, reset } = useChecklistProgress(
    procedure.id || procedure.public_token || procedure.title,
  );
  const [imagePreview, setImagePreview] = useState<ImagePreview | null>(null);
  const [activeStepId, setActiveStepId] = useState<string | null>(null);
  const stepRefs = useRef<Record<string, HTMLElement | null>>({});

  const checklistIds = useMemo(
    () => procedure.content_blocks.filter(block => block.type === 'checklist').map(b => b.id),
    [procedure.content_blocks],
  );
  const checkedCount = checklistIds.filter(id => checked.has(id)).length;
  const progress = checklistIds.length ? Math.round((checkedCount / checklistIds.length) * 100) : 0;

  const isStepDone = (step: ProcedureStep) => {
    const items = step.blocks.filter(block => block.type === 'checklist');
    return items.length > 0 && items.every(block => checked.has(block.id));
  };

  useEffect(() => {
    setActiveStepId(structure.steps[0]?.id ?? null);
    const elements = structure.steps
      .map(step => stepRefs.current[step.id])
      .filter((element): element is HTMLElement => Boolean(element));
    if (!elements.length || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      entries => {
        const visible = entries
          .filter(entry => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        const id = visible[0]?.target.getAttribute('data-step-id');
        if (id) setActiveStepId(id);
      },
      { rootMargin: '-15% 0px -60% 0px' },
    );
    elements.forEach(element => observer.observe(element));
    return () => observer.disconnect();
  }, [structure]);

  const scrollToStep = (stepId: string) => {
    stepRefs.current[stepId]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const updatedLabel = formatRelativeDate(procedure.updated_at || procedure.published_at);
  const targetCounts = procedure.targets.reduce<Partial<Record<ProcedureTargetType, number>>>(
    (acc, target) => ({ ...acc, [target.target_type]: (acc[target.target_type] || 0) + 1 }),
    {},
  );

  const renderBlock = (block: ProcedureBlock) => (
    <BlockView
      key={block.id}
      block={block}
      isInternal={isInternal}
      checked={checked.has(block.id)}
      onToggle={toggle}
      onPreview={setImagePreview}
    />
  );

  return (
    <div className="@container">
      {/* HERO */}
      <header
        className="relative overflow-hidden rounded-2xl px-6 py-8 text-primary-foreground shadow-xl @2xl:px-10 @2xl:py-12"
        style={heroStyle}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full opacity-40 blur-3xl"
          style={{ background: 'var(--brand-accent)' }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-32 -left-16 h-72 w-72 rounded-full bg-primary-foreground/10 blur-3xl"
        />

        <div className="relative">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-foreground/10 px-3 py-1 ring-1 ring-primary-foreground/20">
              <BookOpenCheck className="h-3.5 w-3.5" />
              {procedure.category || 'Procedimento'}
            </span>
            <span className="rounded-full bg-primary-foreground/10 px-3 py-1 ring-1 ring-primary-foreground/20">
              {usageModeLabels[procedure.usage_mode]}
            </span>
            {isInternal && (
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 ring-1 ${
                  procedure.status === 'published'
                    ? 'bg-[var(--brand-accent)] text-[var(--brand-accent-foreground)] ring-transparent'
                    : 'bg-primary-foreground/10 ring-primary-foreground/20'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    procedure.status === 'published' ? 'bg-current' : 'bg-primary-foreground/60'
                  }`}
                />
                {statusLabels[procedure.status]}
              </span>
            )}
          </div>

          <h1 className="mt-5 max-w-3xl text-3xl font-semibold leading-tight tracking-tight @2xl:text-4xl">
            {procedure.title}
          </h1>
          {procedure.description && (
            <p className="mt-4 max-w-2xl text-base leading-7 text-primary-foreground/80 @2xl:text-lg">
              {procedure.description}
            </p>
          )}

          <dl className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-primary-foreground/80">
            <div className="flex items-center gap-1.5">
              <ListOrdered className="h-4 w-4" />
              <dt className="sr-only">Passos</dt>
              <dd>
                {structure.steps.length} {structure.steps.length === 1 ? 'passo' : 'passos'}
              </dd>
            </div>
            <div className="flex items-center gap-1.5">
              <Clock className="h-4 w-4" />
              <dt className="sr-only">Tempo estimado</dt>
              <dd>~{readingMinutes} min</dd>
            </div>
            {procedure.attachments.length > 0 && (
              <div className="flex items-center gap-1.5">
                <Paperclip className="h-4 w-4" />
                <dt className="sr-only">Anexos</dt>
                <dd>
                  {procedure.attachments.length}{' '}
                  {procedure.attachments.length === 1 ? 'anexo' : 'anexos'}
                </dd>
              </div>
            )}
            {updatedLabel && (
              <div className="flex items-center gap-1.5">
                <CalendarClock className="h-4 w-4" />
                <dt className="sr-only">Atualizado</dt>
                <dd>Atualizado {updatedLabel}</dd>
              </div>
            )}
          </dl>

          <HeroActions actions={actions} />
        </div>
      </header>

      {share && <ShareCard share={share} />}

      {/* CORPO: sumario + passos */}
      <div className="mt-10 grid gap-10 @4xl:grid-cols-[220px_minmax(0,1fr)]">
        {structure.steps.length > 0 && (
          <aside className="hidden @4xl:block">
            <div className="sticky top-4 space-y-5">
              <div>
                <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Neste procedimento
                </p>
                <nav className="space-y-1">
                  {structure.steps.map(step => {
                    const done = isStepDone(step);
                    const active = activeStepId === step.id;
                    return (
                      <button
                        key={step.id}
                        type="button"
                        onClick={() => scrollToStep(step.id)}
                        className={`flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left text-sm transition ${
                          active
                            ? 'bg-[var(--primary-soft)] font-medium text-[var(--primary-soft-text)]'
                            : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                        }`}
                      >
                        <span
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                            done
                              ? 'bg-[var(--success)] text-white'
                              : active
                                ? 'bg-primary text-primary-foreground'
                                : 'bg-muted text-muted-foreground ring-1 ring-border'
                          }`}
                        >
                          {done ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : step.number}
                        </span>
                        <span className="line-clamp-2">{step.title}</span>
                      </button>
                    );
                  })}
                </nav>
              </div>

              {checklistIds.length > 0 && (
                <ProgressCard
                  checkedCount={checkedCount}
                  total={checklistIds.length}
                  progress={progress}
                  onReset={reset}
                />
              )}
            </div>
          </aside>
        )}

        <div className={`min-w-0 ${structure.steps.length ? '' : '@4xl:col-span-2'}`}>
          {checklistIds.length > 0 && (
            <div className="mb-8 @4xl:hidden">
              <ProgressCard
                checkedCount={checkedCount}
                total={checklistIds.length}
                progress={progress}
                onReset={reset}
              />
            </div>
          )}

          {structure.intro.length > 0 && (
            <section className="mb-10 space-y-4 rounded-2xl border border-border bg-card p-6 backdrop-blur">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-soft-text)]">
                Antes de comecar
              </p>
              {structure.intro.map(renderBlock)}
            </section>
          )}

          {structure.steps.length === 0 && structure.intro.length === 0 && (
            <div className="rounded-2xl border border-dashed border-input p-10 text-center text-sm text-muted-foreground">
              Este procedimento ainda nao tem conteudo.
            </div>
          )}

          <ol className="relative">
            {structure.steps.map((step, index) => {
              const done = isStepDone(step);
              const active = activeStepId === step.id;
              const isLast = index === structure.steps.length - 1;
              return (
                <li
                  key={step.id}
                  ref={element => {
                    stepRefs.current[step.id] = element;
                  }}
                  data-step-id={step.id}
                  className={`relative scroll-mt-6 pl-14 ${isLast ? '' : 'pb-12'}`}
                >
                  {!isLast && (
                    <span
                      aria-hidden
                      className={`absolute bottom-0 left-[19px] top-11 w-0.5 rounded-full ${
                        done ? 'bg-[var(--success)]/50' : 'bg-border'
                      }`}
                    />
                  )}
                  <span
                    className={`absolute left-0 top-0 flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold shadow-sm transition ${
                      done
                        ? 'bg-[var(--success)] text-white'
                        : active
                          ? 'bg-primary text-primary-foreground ring-4 ring-[var(--primary-soft)]'
                          : 'bg-card text-foreground ring-1 ring-border'
                    }`}
                  >
                    {done ? <Check className="h-5 w-5" strokeWidth={3} /> : step.number}
                  </span>

                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Passo {step.number} de {structure.steps.length}
                  </p>
                  <h2 className="mt-1 text-xl font-semibold tracking-tight text-foreground">
                    {step.title}
                  </h2>

                  {step.blocks.length > 0 && (
                    <div className="mt-4 space-y-4 rounded-2xl border border-border bg-card p-5 shadow-sm backdrop-blur @2xl:p-6">
                      {step.blocks.map(renderBlock)}
                    </div>
                  )}
                </li>
              );
            })}
          </ol>

          {structure.steps.length > 0 && (
            <section className="mt-12 overflow-hidden rounded-2xl border border-border bg-card p-8 text-center shadow-sm backdrop-blur">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent-soft-text)]">
                <Sparkles className="h-7 w-7" />
              </span>
              <h2 className="mt-4 text-2xl font-semibold tracking-tight text-foreground">
                Tudo pronto!
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
                {isInternal
                  ? 'Esse e o fim do passo a passo. Compartilhe com o cliente ou ajuste o conteudo sempre que precisar.'
                  : 'Voce chegou ao fim do passo a passo. Se ainda tiver duvidas, fale com nosso atendimento.'}
              </p>
              {isInternal && share?.onCopy && !share.copyDisabled && (
                <button
                  type="button"
                  onClick={share.onCopy}
                  className="mt-6 inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-md transition hover:-translate-y-0.5 hover:shadow-lg"
                >
                  <Copy className="h-4 w-4" />
                  Copiar link para o cliente
                </button>
              )}
            </section>
          )}

          {procedure.attachments.length > 0 && (
            <section className="mt-12">
              <h2 className="flex items-center gap-2 text-lg font-semibold text-foreground">
                <Paperclip className="h-5 w-5 text-[var(--accent-soft-text)]" />
                Materiais de apoio
              </h2>
              <div className="mt-4 grid gap-4 @xl:grid-cols-2 @5xl:grid-cols-3">
                {procedure.attachments.map(attachment => (
                  <AttachmentCard
                    key={attachment.id}
                    attachment={attachment}
                    onPreview={setImagePreview}
                  />
                ))}
              </div>
            </section>
          )}

          {isInternal && (
            <details className="group mt-12 rounded-2xl border border-border bg-card backdrop-blur">
              <summary className="flex cursor-pointer list-none items-center justify-between px-5 py-4 text-sm font-semibold text-foreground">
                Detalhes do procedimento
                <ChevronDown className="h-4 w-4 text-muted-foreground transition group-open:rotate-180" />
              </summary>
              <dl className="grid gap-5 border-t border-border px-5 py-5 text-sm @xl:grid-cols-2">
                <DetailItem label="Categoria">{procedure.category || 'Sem categoria'}</DetailItem>
                <DetailItem label="Tags">
                  {procedure.tags.length ? (
                    <span className="flex flex-wrap gap-1.5">
                      {procedure.tags.map(tag => (
                        <span
                          key={tag}
                          className="rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-xs text-[var(--accent-soft-text)]"
                        >
                          {tag}
                        </span>
                      ))}
                    </span>
                  ) : (
                    'Sem tags'
                  )}
                </DetailItem>
                <DetailItem label="Visibilidade">
                  {[...new Set(procedure.visibility.map(item => scopeLabels[item.scope_type]))].join(
                    ', ',
                  ) || 'Todos os atendentes'}
                </DetailItem>
                <DetailItem label="Sugestoes automaticas">
                  {Object.entries(targetCounts)
                    .map(([type, count]) => `${targetLabels[type as ProcedureTargetType]} (${count})`)
                    .join(', ') || 'Nenhuma regra cadastrada'}
                </DetailItem>
                {procedure.created_at && (
                  <DetailItem label="Criado em">
                    {new Date(procedure.created_at).toLocaleString('pt-BR')}
                  </DetailItem>
                )}
                {procedure.published_at && (
                  <DetailItem label="Publicado em">
                    {new Date(procedure.published_at).toLocaleString('pt-BR')}
                  </DetailItem>
                )}
              </dl>
            </details>
          )}
        </div>
      </div>

      {imagePreview && (
        <ImagePreviewModal image={imagePreview} onClose={() => setImagePreview(null)} />
      )}
    </div>
  );
}

function ProgressCard({
  checkedCount,
  total,
  progress,
  onReset,
}: {
  checkedCount: number;
  total: number;
  progress: number;
  onReset: () => void;
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-4 backdrop-blur">
      <div className="flex items-baseline justify-between">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Progresso
        </p>
        <p className="text-sm font-semibold text-foreground">{progress}%</p>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted ring-1 ring-border">
        <div
          className="h-full rounded-full bg-[var(--success)] transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>
      <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
        <span>
          {checkedCount} de {total} itens
        </span>
        {checkedCount > 0 && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1 hover:text-foreground"
          >
            <RotateCcw className="h-3 w-3" />
            Reiniciar
          </button>
        )}
      </div>
    </div>
  );
}

function DetailItem({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </dt>
      <dd className="mt-1 text-foreground">{children}</dd>
    </div>
  );
}
