import { useCallback, useEffect, useMemo, useState, type ChangeEvent } from 'react';
import { toast } from 'sonner';
import {
  Archive,
  BookOpenCheck,
  CheckSquare,
  Edit,
  File,
  FileText,
  Globe2,
  Image,
  Link,
  Loader2,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Search,
  Send,
  Trash2,
  Upload,
  Video,
  X,
} from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  Button,
} from '@evoapi/design-system';

import { usePermissions } from '@/contexts/PermissionsContext';
import { proceduresService } from '@/services/procedures';
import type {
  Procedure,
  ProcedureBlock,
  ProcedureBlockType,
  ProcedureFormData,
  ProcedureTarget,
  ProcedureTargetType,
  ProcedureUsageMode,
  ProcedureVisibility,
  ProcedureVisibilityScope,
} from '@/types/procedures';
import ProcedureShowcase, {
  type ProcedureShowcaseAction,
  type ProcedureShowcaseShare,
} from '@/components/procedures/ProcedureShowcase';

type VisibilityDraft = {
  all: boolean;
  publicLink: boolean;
  teamIds: string;
  inboxIds: string;
};

type TargetsDraft = Record<ProcedureTargetType, string>;

type ProcedureDraft = {
  title: string;
  description: string;
  category: string;
  tags: string;
  usageMode: ProcedureUsageMode;
  blocks: ProcedureBlock[];
  visibility: VisibilityDraft;
  targets: TargetsDraft;
  attachments: File[];
  removeAttachmentIds: string[];
};

const emptyTargets = (): TargetsDraft => ({
  label: '',
  product: '',
  inbox: '',
  pipeline_stage: '',
});

const newBlock = (type: ProcedureBlockType): ProcedureBlock => ({
  id:
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID()
      : String(Date.now()),
  type,
  text: type === 'heading' ? 'Novo titulo' : '',
  label: type === 'button' ? 'Abrir link' : '',
  url: ['image', 'video', 'file', 'link', 'button'].includes(type) ? '' : undefined,
  checked: type === 'checklist' ? false : undefined,
  level: type === 'heading' ? 2 : undefined,
});

const emptyDraft = (): ProcedureDraft => ({
  title: '',
  description: '',
  category: '',
  tags: '',
  usageMode: 'internal',
  blocks: [newBlock('heading'), newBlock('paragraph'), newBlock('checklist')],
  visibility: {
    all: true,
    publicLink: false,
    teamIds: '',
    inboxIds: '',
  },
  targets: emptyTargets(),
  attachments: [],
  removeAttachmentIds: [],
});

const splitIds = (value: string) =>
  value
    .split(/[\n,;]/)
    .map(item => item.trim())
    .filter(Boolean);

const labelsByUsageMode: Record<ProcedureUsageMode, string> = {
  internal: 'Interno',
  customer: 'Cliente',
  both: 'Interno e cliente',
};

const labelsByScope: Record<ProcedureVisibilityScope, string> = {
  all: 'Todos',
  team: 'Time',
  inbox: 'Canal',
  public_link: 'Link publico',
};

const labelsByBlock: Record<ProcedureBlockType, string> = {
  heading: 'Titulo',
  paragraph: 'Texto',
  checklist: 'Checklist',
  image: 'Imagem',
  video: 'Video',
  file: 'Arquivo',
  link: 'Link',
  button: 'Botao',
};

const targetLabelsForForm: Record<ProcedureTargetType, string> = {
  label: 'Etiquetas',
  product: 'Produtos',
  inbox: 'Canais/inboxes',
  pipeline_stage: 'Etapas do funil',
};

const blockButtons: Array<{ type: ProcedureBlockType; icon: typeof FileText }> = [
  { type: 'heading', icon: FileText },
  { type: 'paragraph', icon: FileText },
  { type: 'checklist', icon: CheckSquare },
  { type: 'image', icon: Image },
  { type: 'video', icon: Video },
  { type: 'file', icon: File },
  { type: 'link', icon: Link },
  { type: 'button', icon: Send },
];

function getPublicProcedureUrl(procedure: Procedure) {
  if (!procedure.public_token) return '';

  return `${window.location.origin}/procedures/public/${procedure.public_token}`;
}

function hasPublicLinkVisibility(procedure: Procedure) {
  return procedure.visibility.some(item => item.scope_type === 'public_link');
}

function draftFromProcedure(procedure: Procedure): ProcedureDraft {
  const visibility: VisibilityDraft = {
    all: procedure.visibility.some(item => item.scope_type === 'all'),
    publicLink: procedure.visibility.some(item => item.scope_type === 'public_link'),
    teamIds: procedure.visibility
      .filter(item => item.scope_type === 'team')
      .map(item => item.scope_id)
      .filter(Boolean)
      .join('\n'),
    inboxIds: procedure.visibility
      .filter(item => item.scope_type === 'inbox')
      .map(item => item.scope_id)
      .filter(Boolean)
      .join('\n'),
  };

  const targets = emptyTargets();
  procedure.targets.forEach(target => {
    targets[target.target_type] = [targets[target.target_type], target.target_id]
      .filter(Boolean)
      .join('\n');
  });

  return {
    title: procedure.title,
    description: procedure.description || '',
    category: procedure.category || '',
    tags: procedure.tags.join(', '),
    usageMode: procedure.usage_mode,
    blocks: procedure.content_blocks.length ? procedure.content_blocks : [newBlock('paragraph')],
    visibility,
    targets,
    attachments: [],
    removeAttachmentIds: [],
  };
}

function toPayload(draft: ProcedureDraft): ProcedureFormData {
  const visibility: ProcedureVisibility[] = [];

  if (draft.visibility.all) visibility.push({ scope_type: 'all', scope_id: null });
  if (draft.visibility.publicLink) visibility.push({ scope_type: 'public_link', scope_id: null });
  splitIds(draft.visibility.teamIds).forEach(scopeId =>
    visibility.push({ scope_type: 'team', scope_id: scopeId }),
  );
  splitIds(draft.visibility.inboxIds).forEach(scopeId =>
    visibility.push({ scope_type: 'inbox', scope_id: scopeId }),
  );

  const targets: ProcedureTarget[] = [];
  Object.entries(draft.targets).forEach(([targetType, value]) => {
    splitIds(value).forEach(targetId =>
      targets.push({ target_type: targetType as ProcedureTargetType, target_id: targetId }),
    );
  });

  return {
    title: draft.title.trim(),
    description: draft.description.trim(),
    category: draft.category.trim(),
    tags: splitIds(draft.tags),
    usage_mode: draft.usageMode,
    content_blocks: draft.blocks,
    visibility,
    targets,
    attachments: draft.attachments,
    removeAttachmentIds: draft.removeAttachmentIds,
  };
}

export default function Procedures() {
  const { can, isReady } = usePermissions();
  const [procedures, setProcedures] = useState<Procedure[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingProcedure, setEditingProcedure] = useState<Procedure | null>(null);
  const [draft, setDraft] = useState<ProcedureDraft>(() => emptyDraft());
  const [listCollapsed, setListCollapsed] = useState(false);
  const [pendingArchive, setPendingArchive] = useState<Procedure | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const loadProcedures = useCallback(async () => {
    if (!isReady || !can('procedures', 'read')) return;

    setLoading(true);
    try {
      const response = await proceduresService.getProcedures(searchQuery || undefined, 100);
      setProcedures(response.data);
      setSelectedId(current => current || response.data[0]?.id || null);
    } catch (error) {
      console.error('Error loading procedures:', error);
      toast.error('Nao foi possivel carregar os procedimentos.');
    } finally {
      setLoading(false);
    }
  }, [can, isReady, searchQuery]);

  useEffect(() => {
    loadProcedures();
  }, [loadProcedures]);

  const filteredProcedures = useMemo(() => procedures, [procedures]);

  const selectedProcedure = useMemo(
    () =>
      filteredProcedures.find(procedure => procedure.id === selectedId) ||
      filteredProcedures[0] ||
      null,
    [filteredProcedures, selectedId],
  );

  const openCreateDialog = () => {
    if (!can('procedures', 'create') || !can('procedures', 'manage_visibility')) {
      toast.error('Seu perfil nao pode criar procedimentos.');
      return;
    }

    setEditingProcedure(null);
    setDraft(emptyDraft());
    setDialogOpen(true);
  };

  const openEditDialog = (procedure: Procedure) => {
    if (!can('procedures', 'update')) {
      toast.error('Seu perfil nao pode editar procedimentos.');
      return;
    }

    setEditingProcedure(procedure);
    setDraft(draftFromProcedure(procedure));
    setDialogOpen(true);
  };

  const updateBlock = (id: string, updates: Partial<ProcedureBlock>) => {
    setDraft(current => ({
      ...current,
      blocks: current.blocks.map(block => (block.id === id ? { ...block, ...updates } : block)),
    }));
  };

  const removeBlock = (id: string) => {
    setDraft(current => ({
      ...current,
      blocks: current.blocks.filter(block => block.id !== id),
    }));
  };

  const addBlock = (type: ProcedureBlockType) => {
    setDraft(current => ({ ...current, blocks: [...current.blocks, newBlock(type)] }));
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    setDraft(current => ({ ...current, attachments: [...current.attachments, ...files] }));
    event.target.value = '';
  };

  const replaceProcedureInState = (procedure: Procedure) => {
    setProcedures(current =>
      current.map(item => (item.id === procedure.id ? procedure : item)),
    );
    setSelectedId(procedure.id);
  };

  const resolvePublicLinkProcedure = async (procedure: Procedure) => {
    let currentProcedure = procedure;

    if (!currentProcedure.public_token) {
      try {
        currentProcedure = await proceduresService.getProcedure(procedure.id);
        replaceProcedureInState(currentProcedure);
      } catch (error) {
        console.error('Error loading public procedure token:', error);
      }
    }

    if (!currentProcedure.public_token && currentProcedure.status === 'published') {
      try {
        currentProcedure = await proceduresService.publishProcedure(procedure.id);
        replaceProcedureInState(currentProcedure);
      } catch (error) {
        console.error('Error generating public procedure token:', error);
        toast.error('Nao foi possivel gerar o link publico.');
        return null;
      }
    }

    return currentProcedure.public_token ? currentProcedure : null;
  };

  const copyPublicLink = async (procedure: Procedure) => {
    const procedureWithToken = await resolvePublicLinkProcedure(procedure);
    const publicUrl = procedureWithToken ? getPublicProcedureUrl(procedureWithToken) : '';

    if (!publicUrl) {
      toast.error('Publique o procedimento para gerar o link publico.');
      return;
    }

    try {
      await navigator.clipboard.writeText(publicUrl);
      toast.success('Link publico copiado.');
    } catch (error) {
      console.error('Error copying public procedure link:', error);
      toast.error('Nao foi possivel copiar o link.');
    }
  };

  const markAttachmentForRemoval = (attachmentId: string) => {
    setDraft(current => ({
      ...current,
      removeAttachmentIds: current.removeAttachmentIds.includes(attachmentId)
        ? current.removeAttachmentIds.filter(id => id !== attachmentId)
        : [...current.removeAttachmentIds, attachmentId],
    }));
  };

  const saveProcedure = async () => {
    if (!draft.title.trim()) {
      toast.error('Informe o titulo do procedimento.');
      return;
    }

    setSaving(true);
    try {
      const payload = toPayload(draft);
      let saved: Procedure;
      if (editingProcedure) {
        const updatePayload: Partial<ProcedureFormData> = { ...payload };
        const hasPublicVisibility = updatePayload.visibility?.some(
          item => item.scope_type === 'public_link',
        );
        if (
          !can('procedures', 'manage_visibility') ||
          (hasPublicVisibility && !can('procedures', 'share'))
        ) {
          delete updatePayload.visibility;
        }
        saved = await proceduresService.updateProcedure(editingProcedure.id, updatePayload);
      } else {
        saved = await proceduresService.createProcedure(payload);
      }

      toast.success(editingProcedure ? 'Procedimento atualizado.' : 'Procedimento criado.');
      setDialogOpen(false);
      setEditingProcedure(null);
      setSelectedId(saved.id);
      await loadProcedures();
    } catch (error) {
      console.error('Error saving procedure:', error);
      toast.error('Nao foi possivel salvar o procedimento.');
    } finally {
      setSaving(false);
    }
  };

  const publishProcedure = async (procedure: Procedure) => {
    if (!can('procedures', 'publish')) {
      toast.error('Seu perfil nao pode publicar procedimentos.');
      return;
    }

    setSaving(true);
    try {
      const saved = await proceduresService.publishProcedure(procedure.id);
      toast.success('Procedimento publicado.');
      setSelectedId(saved.id);
      await loadProcedures();
    } catch (error) {
      console.error('Error publishing procedure:', error);
      toast.error('Nao foi possivel publicar o procedimento.');
    } finally {
      setSaving(false);
    }
  };

  const archiveProcedure = async (procedure: Procedure) => {
    if (!can('procedures', 'update')) {
      toast.error('Seu perfil nao pode arquivar procedimentos.');
      return;
    }

    setSaving(true);
    try {
      await proceduresService.archiveProcedure(procedure.id);
      toast.success('Procedimento arquivado.');
      setPendingArchive(null);
      setSelectedId(null);
      await loadProcedures();
    } catch (error) {
      console.error('Error archiving procedure:', error);
      toast.error('Nao foi possivel arquivar o procedimento.');
    } finally {
      setSaving(false);
    }
  };

  const buildShowcaseActions = (procedure: Procedure): ProcedureShowcaseAction[] => {
    const actions: ProcedureShowcaseAction[] = [];
    const canPublish = procedure.status !== 'published' && can('procedures', 'publish');

    if (canPublish) {
      actions.push({
        key: 'publish',
        label: 'Publicar',
        icon: Globe2,
        tone: 'primary',
        disabled: saving,
        onClick: () => publishProcedure(procedure),
      });
    }
    if (can('procedures', 'update')) {
      actions.push({
        key: 'edit',
        label: 'Editar',
        icon: Edit,
        tone: canPublish ? 'secondary' : 'primary',
        onClick: () => openEditDialog(procedure),
      });
      actions.push({
        key: 'archive',
        label: 'Arquivar',
        icon: Archive,
        placement: 'menu',
        disabled: saving,
        onClick: () => setPendingArchive(procedure),
      });
    }

    return actions;
  };

  const buildShowcaseShare = (procedure: Procedure): ProcedureShowcaseShare | null => {
    if (!hasPublicLinkVisibility(procedure)) return null;

    const isPublished = procedure.status === 'published';
    return {
      url: procedure.public_token ? getPublicProcedureUrl(procedure) : undefined,
      message: isPublished
        ? 'Clique em Gerar link para criar o link de compartilhamento.'
        : 'Publique o procedimento para gerar o link de compartilhamento.',
      copyLabel: procedure.public_token ? 'Copiar link' : 'Gerar link',
      copyDisabled: saving || !isPublished,
      onCopy: can('procedures', 'share') ? () => copyPublicLink(procedure) : undefined,
    };
  };

  return (
    <div
      className="flex h-full min-h-0 flex-col bg-background p-4"
      data-tour="settings-procedures-page"
    >
      <div className="mb-4 flex flex-col gap-3 rounded-xl border border-border bg-card px-5 py-4 backdrop-blur md:flex-row md:items-center md:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--accent-soft-text)]">
            <BookOpenCheck className="h-4 w-4" />
            Base de atendimento
          </div>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-foreground">Procedimentos</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Cadastre passo a passo com midias, escopos de visibilidade e uso interno ou para
            cliente.
          </p>
        </div>

        {isReady && can('procedures', 'create') && can('procedures', 'manage_visibility') && (
          <Button onClick={openCreateDialog}>
            <Plus className="mr-2 h-4 w-4" />
            Novo procedimento
          </Button>
        )}
      </div>

      <div
        className={`grid min-h-0 flex-1 grid-cols-1 gap-4 ${
          listCollapsed ? '' : 'lg:grid-cols-[420px_minmax(0,1fr)]'
        }`}
      >
        <section
          className={`flex min-h-0 flex-col overflow-hidden rounded-xl border border-border bg-card backdrop-blur ${
            listCollapsed ? 'lg:hidden' : ''
          }`}
        >
          <div className="border-b border-border p-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <input
                value={searchQuery}
                onChange={event => setSearchQuery(event.target.value)}
                placeholder="Buscar por titulo, categoria, tag ou conteudo"
                className="h-9 w-full rounded-lg border border-input bg-background pl-9 pr-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/20"
              />
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-auto">
            {loading ? (
              <div className="flex h-48 items-center justify-center text-sm text-muted-foreground">
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Carregando procedimentos...
              </div>
            ) : filteredProcedures.length === 0 ? (
              <div className="flex h-48 flex-col items-center justify-center px-8 text-center text-sm text-muted-foreground">
                <BookOpenCheck className="mb-3 h-8 w-8 opacity-40" />
                Nenhum procedimento encontrado.
              </div>
            ) : (
              <div className="space-y-1 p-2">
                {filteredProcedures.map(procedure => (
                  <button
                    key={procedure.id}
                    type="button"
                    onClick={() => setSelectedId(procedure.id)}
                    aria-current={selectedProcedure?.id === procedure.id}
                    className={`relative w-full rounded-lg px-4 py-3 text-left transition ${
                      selectedProcedure?.id === procedure.id
                        ? 'bg-[var(--primary-soft)] ring-1 ring-primary/20 before:absolute before:inset-y-3 before:left-0 before:w-1 before:rounded-full before:bg-primary'
                        : 'hover:bg-muted'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-foreground">
                          {procedure.title}
                        </p>
                        <p className="mt-1 line-clamp-2 text-xs leading-5 text-muted-foreground">
                          {procedure.description || 'Sem descricao'}
                        </p>
                      </div>
                      <span
                        className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${
                          procedure.status === 'published'
                            ? 'bg-[var(--success)]/10 text-[var(--success)]'
                            : 'bg-muted text-muted-foreground ring-1 ring-border'
                        }`}
                      >
                        {procedure.status === 'published' ? 'Publicado' : 'Rascunho'}
                      </span>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-1">
                      {procedure.category && (
                        <span className="rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-xs text-[var(--accent-soft-text)]">
                          {procedure.category}
                        </span>
                      )}
                      <span className="rounded-full bg-[var(--primary-soft)] px-2 py-0.5 text-xs text-[var(--primary-soft-text)]">
                        {labelsByUsageMode[procedure.usage_mode]}
                      </span>
                      {procedure.visibility.slice(0, 3).map(visibility => (
                        <span
                          key={`${visibility.scope_type}-${visibility.scope_id || 'global'}`}
                          className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground ring-1 ring-border"
                        >
                          {labelsByScope[visibility.scope_type]}
                        </span>
                      ))}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>

        <section className="min-h-0 overflow-auto rounded-xl border border-border bg-background/40">
          {selectedProcedure ? (
            <div className="mx-auto max-w-5xl p-4 md:p-6">
              <div className="mb-3 hidden justify-end lg:flex">
                <button
                  type="button"
                  onClick={() => setListCollapsed(collapsed => !collapsed)}
                  className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground"
                >
                  {listCollapsed ? (
                    <PanelLeftOpen className="h-4 w-4" />
                  ) : (
                    <PanelLeftClose className="h-4 w-4" />
                  )}
                  {listCollapsed ? 'Mostrar lista' : 'Expandir leitura'}
                </button>
              </div>
              <ProcedureShowcase
                procedure={selectedProcedure}
                variant="internal"
                actions={buildShowcaseActions(selectedProcedure)}
                share={buildShowcaseShare(selectedProcedure)}
              />
            </div>
          ) : (
            <div className="flex h-full min-h-[320px] flex-col items-center justify-center text-center text-sm text-muted-foreground">
              <BookOpenCheck className="mb-3 h-10 w-10 opacity-40" />
              Selecione ou crie um procedimento.
            </div>
          )}
        </section>
      </div>

      {dialogOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="flex max-h-[94vh] w-full max-w-[1280px] flex-col overflow-hidden rounded-2xl border border-border bg-popover text-popover-foreground shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-border px-6 py-5">
              <div>
                <h2 className="text-xl font-semibold text-foreground">
                  {editingProcedure ? 'Editar procedimento' : 'Novo procedimento'}
                </h2>
                <p className="mt-1 max-w-3xl text-sm text-foreground/80">
                  Defina conteudo, anexos, permissao de uso e onde o passo a passo fica disponivel.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDialogOpen(false)}
                className="rounded-md p-2 text-muted-foreground hover:bg-muted hover:text-foreground"
                aria-label="Fechar"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">
              <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
                <div className="min-w-0 space-y-5">
                  <div className="grid gap-4 md:grid-cols-[minmax(0,1.4fr)_minmax(220px,0.6fr)]">
                    <label className="space-y-1 text-sm font-medium text-foreground/80">
                      Titulo
                      <input
                        value={draft.title}
                        onChange={event =>
                          setDraft(current => ({ ...current, title: event.target.value }))
                        }
                        className="h-11 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/20"
                      />
                    </label>
                    <label className="space-y-1 text-sm font-medium text-foreground/80">
                      Categoria
                      <input
                        value={draft.category}
                        onChange={event =>
                          setDraft(current => ({ ...current, category: event.target.value }))
                        }
                        placeholder="Ex: Financeiro, suporte, implantacao"
                        className="h-11 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/20"
                      />
                    </label>
                  </div>

                  <label className="space-y-1 text-sm font-medium text-foreground/80">
                    Descricao
                    <textarea
                      value={draft.description}
                      onChange={event =>
                        setDraft(current => ({ ...current, description: event.target.value }))
                      }
                      rows={3}
                      className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/20"
                    />
                  </label>

                  <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_220px]">
                    <label className="space-y-1 text-sm font-medium text-foreground/80">
                      Tags
                      <input
                        value={draft.tags}
                        onChange={event =>
                          setDraft(current => ({ ...current, tags: event.target.value }))
                        }
                        placeholder="separe por virgula"
                        className="h-11 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/20"
                      />
                    </label>
                    <label className="space-y-1 text-sm font-medium text-foreground/80">
                      Uso permitido
                      <select
                        value={draft.usageMode}
                        onChange={event =>
                          setDraft(current => ({
                            ...current,
                            usageMode: event.target.value as ProcedureUsageMode,
                          }))
                        }
                        className="h-11 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/20"
                      >
                        <option value="internal">Somente interno</option>
                        <option value="customer">Enviar ao cliente</option>
                        <option value="both">Interno e cliente</option>
                      </select>
                    </label>
                  </div>

                  <div className="overflow-hidden rounded-xl border border-border bg-muted/50">
                    <div className="flex flex-col gap-3 border-b border-border px-4 py-3 lg:flex-row lg:items-center lg:justify-between">
                      <div>
                        <p className="text-sm font-semibold text-foreground">Blocos do passo a passo</p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          Cada bloco Titulo inicia um novo passo na pagina do procedimento.
                        </p>
                      </div>
                      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:flex lg:flex-wrap">
                        {blockButtons.map(({ type, icon: Icon }) => (
                          <Button
                            key={type}
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => addBlock(type)}
                          >
                            <Icon className="mr-1 h-3.5 w-3.5" />
                            {labelsByBlock[type]}
                          </Button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-3 p-4">
                      {draft.blocks.map((block, index) => (
                        <div
                          key={block.id}
                          className="rounded-xl border border-border bg-background p-4 shadow-sm"
                        >
                          <div className="mb-2 flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold uppercase text-muted-foreground">
                              {index + 1}. {labelsByBlock[block.type]}
                            </span>
                            <button
                              type="button"
                              onClick={() => removeBlock(block.id)}
                              className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                              aria-label="Remover bloco"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </div>

                          {['image', 'video', 'file', 'link', 'button'].includes(block.type) && (
                            <div className="mb-2 grid gap-2 md:grid-cols-2">
                              <input
                                value={block.label || ''}
                                onChange={event =>
                                  updateBlock(block.id, { label: event.target.value })
                                }
                                placeholder="Rotulo"
                                className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/20"
                              />
                              <input
                                value={block.url || ''}
                                onChange={event =>
                                  updateBlock(block.id, { url: event.target.value })
                                }
                                placeholder="URL"
                                className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/20"
                              />
                            </div>
                          )}

                          <textarea
                            value={block.text || ''}
                            onChange={event => updateBlock(block.id, { text: event.target.value })}
                            rows={block.type === 'paragraph' ? 4 : 2}
                            placeholder="Conteudo do bloco"
                            className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/20"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <aside className="min-w-0 space-y-4">
                  <div className="rounded-xl border border-border bg-muted/50 p-4">
                    <p className="text-sm font-semibold text-foreground">Visibilidade</p>
                    <label className="mt-3 flex items-center gap-2 text-sm text-foreground/80">
                      <input
                        type="checkbox"
                        className="h-4 w-4 accent-[var(--primary)]"
                        checked={draft.visibility.all}
                        onChange={event =>
                          setDraft(current => ({
                            ...current,
                            visibility: { ...current.visibility, all: event.target.checked },
                          }))
                        }
                      />
                      Todos os atendentes
                    </label>
                    <label className="mt-2 flex items-center gap-2 text-sm text-foreground/80">
                      <input
                        type="checkbox"
                        className="h-4 w-4 accent-[var(--primary)]"
                        checked={draft.visibility.publicLink}
                        onChange={event =>
                          setDraft(current => ({
                            ...current,
                            visibility: { ...current.visibility, publicLink: event.target.checked },
                          }))
                        }
                      />
                      Gerar link publico
                    </label>
                    <label className="mt-3 block text-sm font-medium text-foreground/80">
                      IDs de times
                      <textarea
                        value={draft.visibility.teamIds}
                        onChange={event =>
                          setDraft(current => ({
                            ...current,
                            visibility: { ...current.visibility, teamIds: event.target.value },
                          }))
                        }
                        rows={3}
                        placeholder="Um UUID por linha"
                        className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/20"
                      />
                    </label>
                    <label className="mt-3 block text-sm font-medium text-foreground/80">
                      IDs de canais/inboxes
                      <textarea
                        value={draft.visibility.inboxIds}
                        onChange={event =>
                          setDraft(current => ({
                            ...current,
                            visibility: { ...current.visibility, inboxIds: event.target.value },
                          }))
                        }
                        rows={3}
                        placeholder="Um UUID por linha"
                        className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/20"
                      />
                    </label>
                  </div>

                  <div className="rounded-xl border border-border bg-muted/50 p-4">
                    <p className="text-sm font-semibold text-foreground">Sugestoes automaticas</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Cadastre IDs para preparar sugestao por etiqueta, produto, inbox ou etapa.
                    </p>
                    {Object.keys(draft.targets).map(targetType => (
                      <label
                        key={targetType}
                        className="mt-3 block text-sm font-medium text-foreground/80"
                      >
                        {targetLabelsForForm[targetType as ProcedureTargetType]}
                        <textarea
                          value={draft.targets[targetType as ProcedureTargetType]}
                          onChange={event =>
                            setDraft(current => ({
                              ...current,
                              targets: { ...current.targets, [targetType]: event.target.value },
                            }))
                          }
                          rows={2}
                          placeholder="Um ID por linha"
                          className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/20"
                        />
                      </label>
                    ))}
                  </div>

                  <div className="rounded-xl border border-border bg-muted/50 p-4">
                    <p className="text-sm font-semibold text-foreground">Anexos</p>
                    <label className="mt-3 flex cursor-pointer items-center justify-center gap-2 rounded-md border border-dashed border-input bg-background px-3 py-5 text-sm text-foreground/80 transition hover:border-ring hover:bg-[var(--primary-soft)]">
                      <Upload className="h-4 w-4" />
                      Adicionar arquivos
                      <input type="file" multiple className="hidden" onChange={handleFileChange} />
                    </label>
                    {draft.attachments.length > 0 && (
                      <div className="mt-3 space-y-2">
                        {draft.attachments.map(file => (
                          <div
                            key={`${file.name}-${file.size}`}
                            className="flex items-center justify-between gap-2 text-xs text-foreground/80"
                          >
                            <span className="truncate">{file.name}</span>
                            <span>{Math.ceil(file.size / 1024)} KB</span>
                          </div>
                        ))}
                      </div>
                    )}
                    {editingProcedure?.attachments.length ? (
                      <div className="mt-3 space-y-2">
                        {editingProcedure.attachments.map(attachment => {
                          const removing = draft.removeAttachmentIds.includes(attachment.id);
                          return (
                            <button
                              key={attachment.id}
                              type="button"
                              onClick={() => markAttachmentForRemoval(attachment.id)}
                              className={`flex w-full items-center justify-between gap-2 rounded border px-2 py-1 text-left text-xs ${
                                removing
                                  ? 'border-destructive/40 bg-destructive/10 text-destructive line-through'
                                  : 'border-border bg-background text-foreground/80 hover:border-destructive/40'
                              }`}
                            >
                              <span className="truncate">
                                {attachment.file_name ||
                                  attachment.fallback_title ||
                                  attachment.file_type}
                              </span>
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          );
                        })}
                      </div>
                    ) : null}
                  </div>
                </aside>
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-border px-6 py-4">
              <Button variant="outline" onClick={() => setDialogOpen(false)} disabled={saving}>
                Cancelar
              </Button>
              <Button onClick={saveProcedure} disabled={saving}>
                {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Salvar procedimento
              </Button>
            </div>
          </div>
        </div>
      )}

      <AlertDialog
        open={Boolean(pendingArchive)}
        onOpenChange={open => {
          if (!open && !saving) setPendingArchive(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Arquivar procedimento?</AlertDialogTitle>
            <AlertDialogDescription>
              O procedimento <strong>{pendingArchive?.title}</strong> saira da lista ativa e o link
              publico, se existir, deixara de funcionar para os clientes.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={saving}>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={event => {
                event.preventDefault();
                if (pendingArchive) archiveProcedure(pendingArchive);
              }}
              disabled={saving}
            >
              {saving ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Archive className="mr-2 h-4 w-4" />
              )}
              Arquivar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
