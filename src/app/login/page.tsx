'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabaseBrowser } from '@/lib/supabaseBrowser';

export default function LoginPage() {
  const supabase = supabaseBrowser();
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    setLoading(true);

    try {
      if (mode === 'signup') {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        setMsg('Conta criada. Se o Supabase exigir confirmação de e-mail, confirme e volte para entrar.');
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        router.push('/dashboard');
        router.refresh();
      }
    } catch (err: any) {
      setMsg(err?.message ?? 'Erro inesperado');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="row">
      <div className="col">
        <div className="card">
          <h1>Despachante MVP</h1>
          <p className="small">Login do escritório (multi-empresa). Para portal do cliente, use o link do processo.</p>
          <hr />
          <div className="row">
            <button className={mode === 'login' ? '' : 'secondary'} type="button" onClick={() => setMode('login')}>
              Entrar
            </button>
            <button className={mode === 'signup' ? '' : 'secondary'} type="button" onClick={() => setMode('signup')}>
              Criar conta
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <label>E-mail</label>
            <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="seu@email.com" />

            <label>Senha</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />

            <div style={{ height: 12 }} />
            <button disabled={loading}>{loading ? 'Aguarde…' : mode === 'signup' ? 'Criar conta' : 'Entrar'}</button>
          </form>

          {msg && (
            <>
              <hr />
              <p className="small">{msg}</p>
            </>
          )}
        </div>
      </div>

      <div className="col">
        <div className="card">
          <h2>O que este MVP cobre</h2>
          <div className="kv">
            <div>Serviços</div>
            <div>Transferência, Renovação CNH (triagem + acompanhamento), Baixa de Gravame</div>
            <div>Gargalos</div>
            <div>Digitalização, status ao cliente, recebimento de docs, cobrança por etapa</div>
            <div>Plataforma</div>
            <div>Supabase (free) + Vercel (free)</div>
          </div>
          <hr />
          <p className="small">
            Primeiro acesso: o sistema vai pedir para criar a empresa (onboarding). Depois você cria processos e gera o link do portal do cliente.
          </p>
        </div>
      </div>
    </div>
  );
}
