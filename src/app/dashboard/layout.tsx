import Link from 'next/link';
import { LogoutButton } from '@/components/LogoutButton';
import { supabaseServer } from '@/lib/supabaseServer';
import { redirect } from 'next/navigation';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = supabaseServer();
  const { data } = await supabase.auth.getSession();

  if (!data.session) redirect('/login');

  return (
    <div>
      <div className="card" style={{ marginBottom: 16 }}>
        <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
          <div className="row" style={{ alignItems: 'center' }}>
            <Link href="/dashboard"><strong>Despachante MVP</strong></Link>
            <span className="badge">Teste com clientes</span>
          </div>
          <div className="row" style={{ alignItems: 'center' }}>
            <Link href="/dashboard/processos">Processos</Link>
            <Link href="/dashboard/clientes">Clientes</Link>
            <Link href="/dashboard/veiculos">Veículos</Link>
            <LogoutButton />
          </div>
        </div>
        <div className="small" style={{ marginTop: 8 }}>
          Sessão: {data.session.user.email}
        </div>
      </div>
      {children}
    </div>
  );
}
