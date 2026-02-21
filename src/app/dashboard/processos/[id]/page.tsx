import { notFound } from 'next/navigation';
import { requireOrg } from '@/lib/requireOrg';
import { supabaseAction } from '@/lib/supabaseAction';
import { nanoid } from 'nanoid';
import { PortalLinkButton } from '@/components/PortalLinkButton';
import { ProcessEditor } from '@/components/ProcessEditor';
import { DocumentUploader } from '@/components/DocumentUploader';

export default async function ProcessoDetalhe({ params }: { params: { id: string } }) {
  const { orgId, supabase } = await requireOrg();

  const { data: proc, error } = await supabase
    .from('processes')
    .select('id, org_id, title, type, status, created_at, clients(name, phone), vehicles(plate, renavam)')
    .eq('id', params.id)
    .eq('org_id', orgId)
    .single();

  if (error || !proc) return notFound();

  const { data: tasks } = await supabase
    .from('process_tasks')
    .select('id, title, status, sort_order')
    .eq('process_id', proc.id)
    .eq('org_id', orgId)
    .order('sort_order', { ascending: true });

  const { data: tokens } = await supabase
    .from('portal_tokens')
    .select('token, expires_at, created_at')
    .eq('process_id', proc.id)
    .eq('org_id', orgId)
    .gt('expires_at', new Date().toISOString())
    .order('created_at', { ascending: false })
    .limit(1);

  const baseUrl = process.env.NEXT_PUBLIC_APP_BASE_URL || 'http://localhost:3000';
  const portalUrl = tokens && tokens.length > 0 ? `${baseUrl}/portal/${tokens[0].token}` : null;

  async function createTokenAction() {
    'use server';
    const sb = supabaseAction();

    // Confirma que o usuário tem acesso ao org
    const { data: mem } = await sb.from('memberships').select('org_id').eq('org_id', orgId).limit(1);
    if (!mem || mem.length === 0) throw new Error('Sem acesso ao org');

    const token = nanoid(24);
    const ttlHours = parseInt(process.env.PORTAL_TOKEN_TTL_HOURS || '720', 10); // 30 dias
    const expires = new Date(Date.now() + ttlHours * 3600 * 1000).toISOString();

    const { error } = await sb.from('portal_tokens').insert({
      token,
      org_id: orgId,
      process_id: proc.id,
      expires_at: expires
    });

    if (error) throw error;
    return { token };
  }

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <PortalLinkButton action={createTokenAction} baseUrl={baseUrl} />
      <div className="card"><a href={`/dashboard/processos/${proc.id}/procuracao`}><button className="secondary">Gerar procuração (PDF)</button></a></div>
      <ProcessEditor orgId={orgId} process={proc} tasks={tasks ?? []} portalUrl={portalUrl} />
      <DocumentUploader orgId={orgId} processId={proc.id} />
    </div>
  );
}
