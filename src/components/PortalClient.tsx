'use client';

import { useState } from 'react';

export function PortalClient({
  token,
  title,
  status,
  tasks
}: {
  token: string;
  title: string;
  status: string;
  tasks: { id: string; title: string; status: string }[];
}) {
  const [kind, setKind] = useState('GERAL');
  const [file, setFile] = useState<File | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function upload() {
    if (!file) return;
    setLoading(true);
    setMsg(null);

    try {
      const fd = new FormData();
      fd.append('token', token);
      fd.append('kind', kind);
      fd.append('file', file);

      const res = await fetch('/api/portal/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Falha no upload');

      setFile(null);
      setMsg('Documento enviado. Você pode fechar esta página.');
    } catch (e: any) {
      setMsg(e?.message ?? 'Erro');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card">
      <h1>Portal do Cliente</h1>
      <p className="small"><strong>{title}</strong></p>
      <p className="small">Status atual: <span className="badge">{status}</span></p>
      <hr />

      <h3>Checklist (visual)</h3>
      <div style={{ display: 'grid', gap: 8 }}>
        {tasks.map((t) => (
          <div key={t.id} className="card">
            <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
              <div>{t.title}</div>
              <span className="badge">{t.status}</span>
            </div>
          </div>
        ))}
      </div>

      <hr />
      <h3>Enviar documentos</h3>
      <div className="row">
        <div className="col">
          <label>Tipo</label>
          <select value={kind} onChange={(e) => setKind(e.target.value)}>
            <option value="GERAL">Geral</option>
            <option value="CRLV">CRLV-e / Documento veículo</option>
            <option value="CNH">CNH</option>
            <option value="COMPROVANTE">Comprovante (pagamento/quit.)</option>
            <option value="PROC">Procuração assinada</option>
          </select>
        </div>
        <div className="col">
          <label>Arquivo</label>
          <input type="file" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
        </div>
      </div>
      <div style={{ height: 10 }} />
      <button type="button" onClick={upload} disabled={!file || loading}>
        {loading ? 'Enviando…' : 'Enviar'}
      </button>

      {msg && (
        <>
          <hr />
          <p className="small">{msg}</p>
        </>
      )}

      <p className="small" style={{ marginTop: 12 }}>
        Atenção: envie documentos legíveis. Se for procuração, assine e reconheça firma em cartório antes de enviar.
      </p>
    </div>
  );
}
