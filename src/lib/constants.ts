export const PROCESS_TYPES = [
  { key: 'TRANSFERENCIA', label: 'Transferência de veículo' },
  { key: 'RENOVACAO_CNH', label: 'Renovação de CNH' },
  { key: 'BAIXA_GRAVAME', label: 'Baixa de gravame' }
] as const;

export type ProcessType = (typeof PROCESS_TYPES)[number]['key'];

export const PROCESS_STATUSES = [
  { key: 'NOVO', label: 'Novo' },
  { key: 'PENDENTE_DOCS', label: 'Pendente docs' },
  { key: 'AGENDADO', label: 'Agendado' },
  { key: 'EM_ANDAMENTO', label: 'Em andamento' },
  { key: 'CONCLUIDO', label: 'Concluído' },
  { key: 'CANCELADO', label: 'Cancelado' }
] as const;

export const DEFAULT_TEMPLATES: Record<ProcessType, { title: string; sort: number }[]> = {
  TRANSFERENCIA: [
    { title: 'Receber documentos', sort: 10 },
    { title: 'Conferir checklist', sort: 20 },
    { title: 'Gerar procuração e coletar firma', sort: 30 },
    { title: 'Cobrança (entrada)', sort: 40 },
    { title: 'Agendar vistoria', sort: 50 },
    { title: 'Pós-vistoria / protocolo', sort: 60 },
    { title: 'Cobrança (saldo)', sort: 70 },
    { title: 'Entrega / encerramento', sort: 80 }
  ],
  RENOVACAO_CNH: [
    { title: 'Triagem (regras e documentos)', sort: 10 },
    { title: 'Orientar exames e etapas do cliente', sort: 20 },
    { title: 'Agendar atendimento/exame (se aplicável)', sort: 30 },
    { title: 'Cobrança (entrada)', sort: 40 },
    { title: 'Acompanhar status', sort: 50 },
    { title: 'Procuração (apenas retirada da CNH impressa, se necessário)', sort: 60 },
    { title: 'Cobrança (saldo)', sort: 70 },
    { title: 'Entrega / encerramento', sort: 80 }
  ],
  BAIXA_GRAVAME: [
    { title: 'Receber docs e comprovante de quitação', sort: 10 },
    { title: 'Cobrar baixa do credor (SNG) / registrar protocolo', sort: 20 },
    { title: 'Gerar procuração e coletar firma', sort: 30 },
    { title: 'Cobrança (entrada)', sort: 40 },
    { title: 'Agendar vistoria', sort: 50 },
    { title: 'Pós-vistoria / protocolo', sort: 60 },
    { title: 'Cobrança (saldo)', sort: 70 },
    { title: 'Entrega / encerramento', sort: 80 }
  ]
};
