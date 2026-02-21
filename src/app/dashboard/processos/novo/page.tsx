'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabaseBrowser } from '@/lib/supabaseBrowser';
import { DEFAULT_TEMPLATES, PROCESS_TYPES, ProcessType } from '@/lib/constants';

export default function NovoProcessoPage() {
  const supabase = supabaseBrowser();
  const router = useRouter();

  const [orgId, setOrgId] = useState<string | null>(null);
  const [type, setType] = useState<ProcessType>('TRANSFERENCIA');
  const [title, setTitle] = useState('');
  const [clientName, setClientName] = useState('');
  const [clientCpf, setClientCpf] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [plate, setPlate] = useState('');
  const [renavam, setRenavam] = useState('');
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const { data, error } = await supabase.from('memberships').select('org_id').limit(1);
      if (!error && data && data.length > 0) setOrgId(data[0].org_id);
    })();
  }, [supabase]);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    if (!orgId) return;
    setMsg(null);
    setLoading(true);

    try {
      const defaultTitle =
        title.trim() ||
        `${PROCESS_TYPES.find((t) => t.key === type)?.label ?? type} - ${clientName || plate || 'novo'}`;

      const { data: client, error: cErr } = await supabase
        .from('clients')
        .insert({ org_id: orgId, name: clientName, cpf: clientCpf || null, phone: clientPhone || null })
        .select('id')
        .single();
      if (cErr) throw cErr;

      const { data: vehicle, error: vErr } = await supabase
        .from('vehicles')
        .insert({ org_id: orgId, plate: plate || null, renavam: renavam || null, owner_client_id: client.id })
        .select('id')
        .single();
      if (vErr) throw vErr;

      const { data: proc, error: pErr } = await supabase
        .from('processes')
        .insert({
          org_id: orgId,
          type,
          title: defaultTitle,
          status: 'NOVO',
          client_id: client.id,
          vehicle_id: vehicle.id
        })
        .select('id')
        .single();
      if (pErr) throw pErr;

      const tasks = DEFAULT_TEMPLATES[type].map((t) => ({
        org_id: orgId,
        process_id: proc.id,
        title: t.title,
        status: 'OPEN',
        sort_order: t.sort
      }));

      const { error: tErr } = await supabase.from('process_tasks').insert(tasks);
      if (tErr) throw tErr;

      router.push(`/dashboard/processos/${proc.id}`);
      router.refresh();
    } catch (err: any) {
      setMsg(err?.message ?? 'Falha ao criar processo');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card">
      <h1>Novo processo</h1>
      <p className="small">Cria cliente + veículo + processo e já monta checklist padrão.</p>
      <hr />

      <form onSubmit={create}>
        <div className="row">
          <div className="col">
            <label>Tipo</label>
            <select value={type} onChange={(e) => setType(e.target.value as ProcessType)}>
              {PROCESS_TYPES.map((t) => (
                <option key={t.key} value={t.key}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>
          <div className="col">
            <label>Título (opcional)</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ex.: Transferência - Fulano" />
          </div>
        </div>

        <hr />
        <h3>Cliente</h3>
        <div className="row">
          <div className="col">
            <label>Nome</label>
            <input value={clientName} onChange={(e) => setClientName(e.target.value)} />
          </div>
          <div className="col">
            <label>CPF (opcional)</label>
            <input value={clientCpf} onChange={(e) => setClientCpf(e.target.value)} />
          </div>
          <div className="col">
            <label>Telefone (opcional)</label>
            <input value={clientPhone} onChange={(e) => setClientPhone(e.target.value)} />
          </div>
        </div>

        <hr />
        <h3>Veículo</h3>
        <div className="row">
          <div className="col">
            <label>Placa</label>
            <input value={plate} onChange={(e) => setPlate(e.target.value.toUpperCase())} placeholder="ABC1D23" />
          </div>
          <div className="col">
            <label>Renavam (opcional)</label>
            <input value={renavam} onChange={(e) => setRenavam(e.target.value)} />
          </div>
        </div>

        <div style={{ height: 12 }} />
        <button disabled={loading || !orgId || !clientName.trim()}>{loading ? 'Criando…' : 'Criar'}</button>
      </form>

      {msg && (
        <>
          <hr />
          <p className="small">{msg}</p>
        </>
      )}

      {!orgId && <p className="small">Carregando empresa… (se ficar preso, faça logout/login)</p>}
    </div>
  );
}
