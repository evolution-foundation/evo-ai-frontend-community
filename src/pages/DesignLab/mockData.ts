export interface MockMessage {
  id: string;
  sender: 'client' | 'agent' | 'note';
  author: string;
  text: string;
  time: string;
}

export interface MockConversation {
  id: string;
  contactName: string;
  company: string;
  initials: string;
  channel: 'WhatsApp' | 'Instagram';
  lastPreview: string;
  time: string;
  unread: number;
  agingMinutes?: number;
  status: 'open' | 'waiting' | 'resolved';
  stage: string;
  dealValue: number;
  phone: string;
  email: string;
  tags: string[];
  messages: MockMessage[];
}

export interface MockDeal {
  id: string;
  title: string;
  company: string;
  contact: string;
  value: number;
  stageId: 'lead' | 'qualificacao' | 'proposta' | 'fechamento';
  updatedAt: string;
  channel: 'WhatsApp' | 'Instagram';
  priority?: 'normal' | 'vip';
}

export const INITIAL_CONVERSATIONS: MockConversation[] = [
  {
    id: 'conv-1',
    contactName: 'Mariana Costa',
    company: 'Clínica Vida Integrada',
    initials: 'MC',
    channel: 'WhatsApp',
    lastPreview: 'Perfeito! Podemos alinhar o onboarding para terça de manhã?',
    time: '14:22',
    unread: 0,
    status: 'open',
    stage: 'Proposta enviada',
    dealValue: 4800,
    phone: '+55 (11) 98412-3390',
    email: 'mariana@clinicavida.com.br',
    tags: ['VIP', 'Plano Clínicas', 'White-Label'],
    messages: [
      {
        id: 'm1',
        sender: 'client',
        author: 'Mariana Costa',
        text: 'Oi Camila! Recebi a proposta atualizada com os 6 atendentes e o painel com a nossa identidade visual.',
        time: '14:15',
      },
      {
        id: 'm2',
        sender: 'note',
        author: 'Camila Rocha (nota interna)',
        text: 'Cliente confirmou que quer subir a logo da Clínica Vida e a paleta em verde musgo já no primeiro acesso.',
        time: '14:17',
      },
      {
        id: 'm3',
        sender: 'agent',
        author: 'Camila Rocha',
        text: 'Que ótimo, Mariana! Já deixei o ambiente de vocês preparado. Em menos de 2 minutos vocês configuram as cores, logo e favicon direto em Aparência.',
        time: '14:19',
      },
      {
        id: 'm4',
        sender: 'client',
        author: 'Mariana Costa',
        text: 'Perfeito! Podemos alinhar o onboarding para terça de manhã?',
        time: '14:22',
      },
    ],
  },
  {
    id: 'conv-2',
    contactName: 'Rafael Mendes',
    company: 'Studio Forma Arquitetura',
    initials: 'RM',
    channel: 'WhatsApp',
    lastPreview: 'Consegue confirmar se o número oficial do WhatsApp já migra sem perder o histórico?',
    time: '14:04',
    unread: 2,
    agingMinutes: 18,
    status: 'waiting',
    stage: 'Qualificação',
    dealValue: 3200,
    phone: '+55 (21) 99104-8821',
    email: 'rafael@studioforma.arq.br',
    tags: ['Urgente', 'Migração'],
    messages: [
      {
        id: 'm21',
        sender: 'client',
        author: 'Rafael Mendes',
        text: 'Boa tarde! Hoje usamos 3 celulares espalhados na recepção e estamos perdendo orçamentos.',
        time: '13:58',
      },
      {
        id: 'm22',
        sender: 'client',
        author: 'Rafael Mendes',
        text: 'Consegue confirmar se o número oficial do WhatsApp já migra sem perder o histórico?',
        time: '14:04',
      },
    ],
  },
  {
    id: 'conv-3',
    contactName: 'Fernanda Alencar',
    company: 'Atelier Lumière',
    initials: 'FA',
    channel: 'Instagram',
    lastPreview: 'Adoramos a prévia no modo escuro! Vou aprovar com o financeiro hoje.',
    time: '13:41',
    unread: 1,
    status: 'open',
    stage: 'Fechamento',
    dealValue: 6400,
    phone: '+55 (31) 98772-1044',
    email: 'fernanda@atelierlumiere.com',
    tags: ['VIP', 'Instagram Direct'],
    messages: [
      {
        id: 'm31',
        sender: 'agent',
        author: 'Camila Rocha',
        text: 'Fernanda, segue o link de demonstração com a paleta Ameixa & Ouro Velho aplicada no claro e no escuro.',
        time: '13:35',
      },
      {
        id: 'm32',
        sender: 'client',
        author: 'Fernanda Alencar',
        text: 'Adoramos a prévia no modo escuro! Vou aprovar com o financeiro hoje.',
        time: '13:41',
      },
    ],
  },
  {
    id: 'conv-4',
    contactName: 'Lucas Tavares',
    company: 'Norte Logística',
    initials: 'LT',
    channel: 'WhatsApp',
    lastPreview: 'Tudo certo por aqui, obrigado pelo suporte rápido!',
    time: '11:50',
    unread: 0,
    status: 'resolved',
    stage: 'Cliente ativo',
    dealValue: 2900,
    phone: '+55 (41) 99610-4412',
    email: 'lucas@nortelogistica.com.br',
    tags: ['Suporte'],
    messages: [
      {
        id: 'm41',
        sender: 'agent',
        author: 'Camila Rocha',
        text: 'Pronto, Lucas! Já ajustamos o fluxo de encaminhamento automático para o time comercial.',
        time: '11:46',
      },
      {
        id: 'm42',
        sender: 'client',
        author: 'Lucas Tavares',
        text: 'Tudo certo por aqui, obrigado pelo suporte rápido!',
        time: '11:50',
      },
    ],
  },
];

export const PIPELINE_STAGES: Array<{ id: MockDeal['stageId']; label: string }> = [
  { id: 'lead', label: 'Novo Lead' },
  { id: 'qualificacao', label: 'Qualificação' },
  { id: 'proposta', label: 'Proposta Enviada' },
  { id: 'fechamento', label: 'Fechamento' },
];

export const INITIAL_DEALS: MockDeal[] = [
  {
    id: 'd1',
    title: 'Implantação CRM 8 usuários',
    company: 'Instituto Solaris',
    contact: 'Helena Prado',
    value: 3900,
    stageId: 'lead',
    updatedAt: 'Há 25 min',
    channel: 'WhatsApp',
  },
  {
    id: 'd2',
    title: 'Migração WhatsApp Oficial',
    company: 'Studio Forma Arquitetura',
    contact: 'Rafael Mendes',
    value: 3200,
    stageId: 'qualificacao',
    updatedAt: 'Há 18 min',
    channel: 'WhatsApp',
  },
  {
    id: 'd3',
    title: 'Operação Comercial Multi-Filial',
    company: 'Grupo Vereda',
    contact: 'Bruno Silveira',
    value: 7500,
    stageId: 'qualificacao',
    updatedAt: 'Ontem',
    channel: 'WhatsApp',
    priority: 'vip',
  },
  {
    id: 'd4',
    title: 'Licença White-Label + 6 seats',
    company: 'Clínica Vida Integrada',
    contact: 'Mariana Costa',
    value: 4800,
    stageId: 'proposta',
    updatedAt: 'Hoje, 14:22',
    channel: 'WhatsApp',
    priority: 'vip',
  },
  {
    id: 'd5',
    title: 'Boutique Omnichannel',
    company: 'Atelier Lumière',
    contact: 'Fernanda Alencar',
    value: 6400,
    stageId: 'fechamento',
    updatedAt: 'Hoje, 13:41',
    channel: 'Instagram',
    priority: 'vip',
  },
];

export interface MockAgent {
  id: string;
  name: string;
  role: string;
  channel: string;
  active: boolean;
  conversationsToday: number;
  resolutionRate: string;
}

export const INITIAL_AGENTS: MockAgent[] = [
  {
    id: 'ag-1',
    name: 'Lia · Triagem Clínica',
    role: 'Qualifica agendamentos e consulta procedimentos no MCP',
    channel: 'WhatsApp Oficial',
    active: true,
    conversationsToday: 42,
    resolutionRate: '84%',
  },
  {
    id: 'ag-2',
    name: 'Mateus · Pré-Vendas B2B',
    role: 'Responde dúvidas de planos White-Label e agenda demos',
    channel: 'WhatsApp + Instagram',
    active: true,
    conversationsToday: 19,
    resolutionRate: '76%',
  },
  {
    id: 'ag-3',
    name: 'Clara · Pós-Venda & Retenção',
    role: 'Acompanha NPS e reativa orçamentos em aberto há 7 dias',
    channel: 'WhatsApp Oficial',
    active: false,
    conversationsToday: 0,
    resolutionRate: '91%',
  },
];

export interface MockChannel {
  id: string;
  name: string;
  provider: string;
  identifier: string;
  status: 'connected' | 'attention';
  messagesToday: number;
}

export const INITIAL_CHANNELS: MockChannel[] = [
  {
    id: 'ch-1',
    name: 'WhatsApp Comercial Principal',
    provider: 'WhatsApp Cloud API',
    identifier: '+55 (11) 98412-0001',
    status: 'connected',
    messagesToday: 318,
  },
  {
    id: 'ch-2',
    name: 'Instagram @kaiabi.oficial',
    provider: 'Meta Direct API',
    identifier: '@kaiabi.oficial',
    status: 'connected',
    messagesToday: 94,
  },
  {
    id: 'ch-3',
    name: 'Atendimento Recepção Unidade 2',
    provider: 'Evolution Go',
    identifier: '+55 (11) 97220-4410',
    status: 'attention',
    messagesToday: 12,
  },
];

export interface MockJourney {
  id: string;
  name: string;
  trigger: string;
  active: boolean;
  runsWeek: number;
}

export const INITIAL_JOURNEYS: MockJourney[] = [
  {
    id: 'jn-1',
    name: 'Boas-vindas + Distribuição Comercial',
    trigger: 'Nova conversa no WhatsApp',
    active: true,
    runsWeek: 186,
  },
  {
    id: 'jn-2',
    name: 'Follow-up de Proposta sem Resposta (24h)',
    trigger: 'Card parado em Proposta Enviada',
    active: true,
    runsWeek: 49,
  },
  {
    id: 'jn-3',
    name: 'Pesquisa de Satisfação Pós-Atendimento',
    trigger: 'Conversa resolvida',
    active: false,
    runsWeek: 12,
  },
];

