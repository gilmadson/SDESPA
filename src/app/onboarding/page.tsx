'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabaseBrowser } from '@/lib/supabaseBrowser';

export default function OnboardingPage() {
  const supabase = supabaseBrowser();
  const router = useRouter();
  const [name, setName] = useState('');
  const [msg, setMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function createOrg(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    setLoading(true);

    try {
      const { data: userData, error: userErr } = await supabase.auth.getUser();
      if (userErr) throw userErr;
      const user = userData.user;
      if (!user) throw new Error('Sem sessão');

      const { data: org, error: orgErr } = await supabase
        .from('organizations')
        .insert({ name, owner_user_id: user.id })
        .select('id')
        .single();

      if (orgErr) throw orgErr;

      const { error: memErr } = await supabase.from('memberships').insert({
        org_id: org.id,
        user_id: user.id,
        role: 'owner'
      });

      if (memErr) throw memErr;

      router.push('/dashboard');
      router.refresh();
    } catch (err: any) {
      setMsg(err?.message ?? 'Erro inesperado');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card">
      <h1>Primeiro acesso</h1>
      <p className="small">Crie sua empresa para habilitar multi-usuário/multi-empresa.</p>
      <hr />

      <form onSubmit={createOrg}>
        <label>Nome da empresa</label>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex.: Despachante João" />

        <div style={{ height: 12 }} />
        <button disabled={loading || !name.trim()}>{loading ? 'Criando…' : 'Criar empresa'}</button>
      </form>

      {msg && (
        <>
          <hr />
          <p className="small">{msg}</p>
        </>
      )}
    </div>
  );
}
