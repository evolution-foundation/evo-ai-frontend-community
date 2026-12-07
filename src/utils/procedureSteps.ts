import type { Procedure, ProcedureBlock } from '@/types/procedures';

export type ProcedureStep = {
  id: string;
  number: number;
  title: string;
  blocks: ProcedureBlock[];
};

export type ProcedureStructure = {
  intro: ProcedureBlock[];
  steps: ProcedureStep[];
};

/**
 * Agrupa os blocos do procedimento em passos: cada bloco `heading` abre um passo
 * e os blocos seguintes (ate o proximo heading) formam o corpo dele. Blocos antes
 * do primeiro heading viram introducao. Sem nenhum heading, tudo vira um passo unico.
 */
export function groupProcedureSteps(blocks: ProcedureBlock[]): ProcedureStructure {
  const hasHeading = blocks.some(block => block.type === 'heading');

  if (!hasHeading) {
    return {
      intro: [],
      steps: blocks.length
        ? [{ id: 'step-1', number: 1, title: 'Passo a passo', blocks }]
        : [],
    };
  }

  const intro: ProcedureBlock[] = [];
  const steps: ProcedureStep[] = [];

  blocks.forEach(block => {
    if (block.type === 'heading') {
      const number = steps.length + 1;
      steps.push({
        id: `step-${block.id || number}`,
        number,
        title: block.text?.trim() || `Passo ${number}`,
        blocks: [],
      });
      return;
    }

    const current = steps[steps.length - 1];
    if (current) current.blocks.push(block);
    else intro.push(block);
  });

  return { intro, steps };
}

const WORDS_PER_MINUTE = 200;

export function estimateReadingMinutes(procedure: Procedure): number {
  const text = [
    procedure.title,
    procedure.description,
    ...procedure.content_blocks.map(block => `${block.text || ''} ${block.label || ''}`),
  ].join(' ');

  const words = text.split(/\s+/).filter(Boolean).length;
  const videos = procedure.content_blocks.filter(block => block.type === 'video' && block.url).length;

  return Math.max(1, Math.round(words / WORDS_PER_MINUTE + videos));
}

export function formatFileSize(bytes?: number): string {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function formatRelativeDate(value?: string | null): string {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';

  const diffDays = Math.floor((Date.now() - date.getTime()) / 86_400_000);
  if (diffDays <= 0) return 'hoje';
  if (diffDays === 1) return 'ontem';
  if (diffDays < 30) return `ha ${diffDays} dias`;

  return date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function getUrlHost(url?: string): string {
  if (!url) return '';
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}
