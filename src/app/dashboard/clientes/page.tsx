import { requireOrg } from '@/lib/requireOrg';

export default async function ClientesPage() {
  const { orgId, supabase } = await requireOrg();
  const { data: clients, error } = await supabase
    .from('clients')
    .select('id, name, cpf, phone, created_at')
    .eq('org_id', orgId)
    .order('created_at', { ascending: false })
    .limit(100);

  if (error) throw error;

  return (
    <div className="card">
      <h1>Clientes</h1>
      <p className="small">Últimos 100.</p>
      <hr />
      {!clients || clients.length === 0 ? (
        <p className="small">Nenhum cliente.</p>
      ) : (
        <div style={{ display: 'grid', gap: 8 }}>
          {clients.map((c: any) => (
            <div key={c.id} className="card">
              <div><strong>{c.name}</strong></div>
              <div className="small">{c.phone ?? '—'} • {c.cpf ?? '—'}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
