import { ProcessType } from '@/lib/constants';

export function buildStatusMessage(args: {
  type: ProcessType;
  clientName?: string | null;
  status: string;
  portalUrl?: string | null;
}) {
  const nome = args.clientName ? `, ${args.clientName}` : '';
  const link = args.portalUrl ? `\n\nAcompanhe e envie docs aqui: ${args.portalUrl}` : '';
  const base = `Olá${nome}. Atualização do seu processo: *${args.status}*.`;

  switch (args.type) {
    case 'TRANSFERENCIA':
      return base + `\n\nPróximo passo: conferência/agenda conforme checklist.` + link;
    case 'RENOVACAO_CNH':
      return base + `\n\nLembrete: algumas etapas dependem de comparecimento do titular.` + link;
    case 'BAIXA_GRAVAME':
      return base + `\n\nSe a baixa do credor (SNG) estiver pendente, estamos cobrando e registrando protocolo.` + link;
    default:
      return base + link;
  }
}

export function buildDocRequestMessage(args: {
  type: ProcessType;
  clientName?: string | null;
  portalUrl?: string | null;
}) {
  const nome = args.clientName ? `, ${args.clientName}` : '';
  const link = args.portalUrl ? `\n\nEnvie por aqui: ${args.portalUrl}` : '';
  if (args.type === 'TRANSFERENCIA') {
    return `Olá${nome}. Para avançar na *Transferência*, preciso dos documentos do vendedor e comprador + documento do veículo (CRLV-e/ATPV).` + link;
  }
  if (args.type === 'RENOVACAO_CNH') {
    return `Olá${nome}. Para iniciar a *Renovação da CNH*, envie CNH atual e documentos solicitados no checklist.` + link;
  }
  return `Olá${nome}. Para iniciar a *Baixa de Gravame*, envie comprovante de quitação e documento do veículo.` + link;
}

export function buildChargeMessage(args: {
  clientName?: string | null;
  amount?: string | null;
  pix?: string | null;
}) {
  const nome = args.clientName ? `, ${args.clientName}` : '';
  const valor = args.amount ? `Valor: *${args.amount}*.` : '';
  const pix = args.pix ? `\nPIX: ${args.pix}` : '';
  return `Olá${nome}. Para seguirmos com o próximo passo, preciso da confirmação do pagamento. ${valor}${pix}`.trim();
}
