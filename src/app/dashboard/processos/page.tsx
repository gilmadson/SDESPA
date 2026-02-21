import Link from 'next/link';
import { requireOrg } from '@/lib/requireOrg';
import { PROCESS_TYPES } from '@/lib/constants';

const typeLabel = (key: string) => PROCESS_TYPES.find((t) => t.key === key)?.label ?? key;

export default async function ProcessosPage() {
  const { supabase } = await requireOrg();

  const { data: processos, error } = await supabase
    .from('processes')
    .select('id, title, type, status, created_at, clients(name, phone), vehicles(plate)')
    .order('created_at', { ascending: false })
    .limit(50);

  if (error) throw error;

  return (
    <div className="card">
      <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>Processos</h1>
        <Link href="/dashboard/processos/novo"><button>Novo</button></Link>
      </div>
      <p className="small">Últimos 50.</p>
      <hr />
      {!processos || processos.length === 0 ? (
        <p className="small">Nenhum processo criado.</p>
      ) : (
        <div style={{ display: 'grid', gap: 10 }}>
          {processos.map((p: any) => (
            <Link key={p.id} href={`/dashboard/processos/${p.id}`}>
              <div className="card">
                <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div><strong>{p.title}</strong></div>
                    <div className="small">
                      {typeLabel(p.type)} • {p.clients?.name ?? 'Sem cliente'} • {p.vehicles?.plate ?? 'Sem veículo'}
                    </div>
                  </div>
                  <span className="badge">{p.status}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
