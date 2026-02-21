'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabaseBrowser } from '@/lib/supabaseBrowser';

export default function ProcuracaoPage({ params }: { params: { id: string } }) {
  const supabase = supabaseBrowser();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [proc, setProc] = useState<any>(null);

  const [outNome, setOutNome] = useState('');
  const [outCpf, setOutCpf] = useState('');
  const [outRg, setOutRg] = useState('');
  const [outEnd, setOutEnd] = useState('');
  const [despNome, setDespNome] = useState('');
  const [despCpf, setDespCpf] = useState('');
  const [servico, setServico] = useState('');
  const [placa, setPlaca] = useState('');
  const [renavam, setRenavam] = useState('');
  const [chassi, setChassi] = useState('');

  useEffect(() => {
    (async () => {
      const { data, error } = await supabase
        .from('processes')
        .select('id, title, type, clients(name, cpf), vehicles(plate, renavam, chassi)')
        .eq('id', params.id)
        .single();
      if (!error && data) {
        setProc(data);
        setOutNome(data.clients?.name ?? '');
        setOutCpf(data.clients?.cpf ?? '');
        setPlaca(data.vehicles?.plate ?? '');
        setRenavam(data.vehicles?.renavam ?? '');
        setChassi(data.vehicles?.chassi ?? '');
        setServico(data.type);
      }
    })();
  }, [supabase, params.id]);

  async function gerar(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/procuracao/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          outorgante: { nome: outNome, cpf: outCpf, rg: outRg || undefined, endereco: outEnd || undefined },
          outorgado: { nome: despNome, cpf: despCpf },
          servico,
          veiculo: { placa: placa || undefined, renavam: renavam || undefined, chassi: chassi || undefined }
        })
      });

      if (!res.ok) {
        const j = await res.json();
        throw new Error(j?.error || 'Falha ao gerar');
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'procuracao.pdf';
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card">
      <h1>Gerar procuração</h1>
      <p className="small">Processo: {proc?.title ?? params.id}</p>
      <hr />

      <form onSubmit={gerar}>
        <h3>Outorgante (cliente)</h3>
        <div className="row">
          <div className="col">
            <label>Nome</label>
            <input value={outNome} onChange={(e) => setOutNome(e.target.value)} />
          </div>
          <div className="col">
            <label>CPF</label>
            <input value={outCpf} onChange={(e) => setOutCpf(e.target.value)} />
          </div>
          <div className="col">
            <label>RG (opcional)</label>
            <input value={outRg} onChange={(e) => setOutRg(e.target.value)} />
          </div>
        </div>
        <label>Endereço (opcional)</label>
        <input value={outEnd} onChange={(e) => setOutEnd(e.target.value)} />

        <hr />
        <h3>Outorgado (despachante)</h3>
        <div className="row">
          <div className="col">
            <label>Nome</label>
            <input value={despNome} onChange={(e) => setDespNome(e.target.value)} placeholder="Nome do despachante" />
          </div>
          <div className="col">
            <label>CPF</label>
            <input value={despCpf} onChange={(e) => setDespCpf(e.target.value)} placeholder="CPF do despachante" />
          </div>
        </div>

        <hr />
        <h3>Serviço e veículo</h3>
        <label>Serviço</label>
        <input value={servico} onChange={(e) => setServico(e.target.value)} placeholder="Ex.: Transferência de veículo" />

        <div className="row">
          <div className="col">
            <label>Placa</label>
            <input value={placa} onChange={(e) => setPlaca(e.target.value.toUpperCase())} />
          </div>
          <div className="col">
            <label>Renavam</label>
            <input value={renavam} onChange={(e) => setRenavam(e.target.value)} />
          </div>
          <div className="col">
            <label>Chassi</label>
            <input value={chassi} onChange={(e) => setChassi(e.target.value)} />
          </div>
        </div>

        <div style={{ height: 12 }} />
        <div className="row">
          <button disabled={loading}>Gerar PDF</button>
          <button type="button" className="secondary" onClick={() => router.back()}>
            Voltar
          </button>
        </div>
      </form>

      <p className="small" style={{ marginTop: 12 }}>
        Este PDF é um rascunho para teste. Para operação real, substitua pelo modelo oficial e revise poderes/termos com orientação jurídica.
      </p>
    </div>
  );
}
