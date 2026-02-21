import { notFound } from 'next/navigation';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { PortalClient } from '@/components/PortalClient';

export default async function PortalPage({ params }: { params: { token: string } }) {
  const sb = supabaseAdmin();

  const { data: t, error: tErr } = await sb
    .from('portal_tokens')
    .select('token, org_id, process_id, expires_at')
    .eq('token', params.token)
    .single();

  if (tErr || !t) return notFound();
  if (new Date(t.expires_at).getTime() < Date.now()) return notFound();

  const { data: p } = await sb
    .from('processes')
    .select('id, title, type, status')
    .eq('id', t.process_id)
    .eq('org_id', t.org_id)
    .single();

  if (!p) return notFound();

  const { data: tasks } = await sb
    .from('process_tasks')
    .select('id, title, status, sort_order')
    .eq('process_id', p.id)
    .eq('org_id', t.org_id)
    .order('sort_order', { ascending: true });

  return <PortalClient token={t.token} title={p.title} status={p.status} tasks={(tasks ?? []) as any} />;
}
