import Link from 'next/link';
import { redirect } from 'next/navigation';
import { supabaseServer } from '@/lib/supabaseServer';

export default async function DashboardHome() {
  const supabase = supabaseServer();
  const { data: sessionData } = await supabase.auth.getSession();
  if (!sessionData.session) redirect('/login');

  const { data: memberships } = await supabase
    .from('memberships')
    .select('org_id, role, organizations(name)')
    .limit(1);

  if (!memberships || memberships.length === 0) redirect('/onboarding');

  const org = memberships[0].organizations as any;

  const { count: processosAbertos } = await supabase
    .from('processes')
    .select('*', { count: 'exact', head: true })
    .neq('status', 'CONCLUIDO');

  const { count: clientes } = await supabase.from('clients').select('*', { count: 'exact', head: true });

  return (
    <div className="row">
      <div className="col">
        <div className="card">
          <h1>Painel</h1>
          <p className="small">Empresa: <strong>{org?.name ?? '—'}</strong></p>
          <hr />
          <div className="row">
            <div className="card" style={{ flex: 1 }}>
              <h3>Processos abertos</h3>
              <p style={{ fontSize: 28, marginTop: 6 }}>{processosAbertos ?? 0}</p>
            </div>
            <div className="card" style={{ flex: 1 }}>
              <h3>Clientes</h3>
              <p style={{ fontSize: 28, marginTop: 6 }}>{clientes ?? 0}</p>
            </div>
          </div>
          <hr />
          <div className="row">
            <Link href="/dashboard/processos/novo"><button>Novo processo</button></Link>
            <Link href="/dashboard/processos"><button className="secondary">Ver processos</button></Link>
          </div>
        </div>
      </div>

      <div className="col">
        <div className="card">
          <h2>Como usar no teste</h2>
          <ol>
            <li>Crie um processo (Transferência / CNH / Gravame).</li>
            <li>Envie o link do portal do cliente para ele anexar documentos e acompanhar status.</li>
            <li>Use “Copiar mensagem” para WhatsApp e cobre por etapa.</li>
          </ol>
          <p className="small">
            Objetivo do teste: reduzir digitação, reduzir “qual o status?” e padronizar cobrança.
          </p>
        </div>
      </div>
    </div>
  );
}
