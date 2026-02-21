import { requireOrg } from '@/lib/requireOrg';

export default async function VeiculosPage() {
  const { orgId, supabase } = await requireOrg();
  const { data: vehicles, error } = await supabase
    .from('vehicles')
    .select('id, plate, renavam, chassi, created_at, clients(name)')
    .eq('org_id', orgId)
    .order('created_at', { ascending: false })
    .limit(100);

  if (error) throw error;

  return (
    <div className="card">
      <h1>Veículos</h1>
      <p className="small">Últimos 100.</p>
      <hr />
      {!vehicles || vehicles.length === 0 ? (
        <p className="small">Nenhum veículo.</p>
      ) : (
        <div style={{ display: 'grid', gap: 8 }}>
          {vehicles.map((v: any) => (
            <div key={v.id} className="card">
              <div><strong>{v.plate ?? '—'}</strong> <span className="badge">{v.renavam ?? 'sem renavam'}</span></div>
              <div className="small">Cliente: {v.clients?.name ?? '—'}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
