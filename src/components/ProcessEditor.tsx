'use client';

import { useMemo, useState } from 'react';
import { supabaseBrowser } from '@/lib/supabaseBrowser';
import { PROCESS_STATUSES, PROCESS_TYPES, ProcessType } from '@/lib/constants';
import { buildChargeMessage, buildDocRequestMessage, buildStatusMessage } from '@/lib/messages';

function typeLabel(key: string) {
  return PROCESS_TYPES.find((t) => t.key === key)?.label ?? key;
}

export function ProcessEditor({
  orgId,
  process,
  tasks,
  portalUrl
}: {
  orgId: string;
  process: any;
  tasks: any[];
  portalUrl: string | null;
}) {
  const supabase = supabaseBrowser();
  const [status, setStatus] = useState(process.status as string);
  const [saving, setSaving] = useState(false);
  const [invoiceCents, setInvoiceCents] = useState<number>(0);
  const [pixKey, setPixKey] = useState<string>('');

  const clientName = process.clients?.name ?? null;
  const type = process.type as ProcessType;

  const msgStatus = useMemo(
    () => buildStatusMessage({ type, clientName, status, portalUrl }),
    [type, clientName, status, portalUrl]
  );
  const msgDocs = useMemo(() => buildDocRequestMessage({ type, clientName, portalUrl }), [type, clientName, portalUrl]);
  const msgCharge = useMemo(
    () =>
      buildChargeMessage({
        clientName,
        amount: invoiceCents ? `R$ ${(invoiceCents / 100).toFixed(2)}` : null,
        pix: pixKey || null
      }),
    [clientName, invoiceCents, pixKey]
  );

  async function saveStatus(next: string) {
    setSaving(true);
    try {
      const { error } = await supabase.from('processes').update({ status: next }).eq('id', process.id).eq('org_id', orgId);
      if (error) throw error;
      setStatus(next);
    } finally {
      setSaving(false);
    }
  }

  async function toggleTask(task: any) {
    const next = task.status === 'DONE' ? 'OPEN' : 'DONE';
    const { error } = await supabase
      .from('process_tasks')
      .update({ status: next })
      .eq('id', task.id)
      .eq('org_id', orgId);

    if (!error) task.status = next;
  }

  async function createInvoice() {
    setSaving(true);
    try {
      if (!invoiceCents) throw new Error('Informe o valor (centavos)');
      const { error } = await supabase.from('invoices').insert({
        org_id: orgId,
        process_id: process.id,
        amount_cents: invoiceCents,
        status: 'PENDENTE'
      });
      if (error) throw error;
      alert('Cobrança registrada.');
    } finally {
      setSaving(false);
    }
  }

  async function copy(text: string) {
    await navigator.clipboard.writeText(text);
    alert('Mensagem copiada.');
  }

  return (
    <div className="card">
      <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2>{process.title}</h2>
          <p className="small">
            {typeLabel(process.type)} • {process.clients?.name ?? 'Sem cliente'} • {process.vehicles?.plate ?? 'Sem veículo'}
          </p>
        </div>
        <div style={{ minWidth: 220 }}>
          <label>Status</label>
          <select value={status} onChange={(e) => saveStatus(e.target.value)} disabled={saving}>
            {PROCESS_STATUSES.map((s) => (
              <option key={s.key} value={s.key}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <hr />

      <h3>Checklist</h3>
      <div style={{ display: 'grid', gap: 8 }}>
        {tasks.map((t: any) => (
          <label key={t.id} className="card" style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <input type="checkbox" checked={t.status === 'DONE'} onChange={() => toggleTask(t)} />
            <span>{t.title}</span>
          </label>
        ))}
      </div>

      <hr />

      <h3>Mensagens (WhatsApp)</h3>
      <div className="row">
        <div className="col">
          <label>Status</label>
          <textarea rows={5} value={msgStatus} readOnly />
          <div style={{ height: 8 }} />
          <button className="secondary" type="button" onClick={() => copy(msgStatus)}>Copiar</button>
        </div>
        <div className="col">
          <label>Pedir documentos</label>
          <textarea rows={5} value={msgDocs} readOnly />
          <div style={{ height: 8 }} />
          <button className="secondary" type="button" onClick={() => copy(msgDocs)}>Copiar</button>
        </div>
      </div>

      <div className="row" style={{ marginTop: 12 }}>
        <div className="col">
          <label>PIX (chave ou QR/cole)</label>
          <input value={pixKey} onChange={(e) => setPixKey(e.target.value)} placeholder="Ex.: chave, copia-e-cola..." />
        </div>
        <div className="col">
          <label>Valor (centavos)</label>
          <input
            type="number"
            value={invoiceCents}
            onChange={(e) => setInvoiceCents(parseInt(e.target.value || '0', 10))}
            placeholder="Ex.: 15000 = R$150,00"
          />
        </div>
      </div>

      <div className="row" style={{ marginTop: 8 }}>
        <button type="button" onClick={createInvoice} disabled={saving}>Registrar cobrança</button>
        <button className="secondary" type="button" onClick={() => copy(msgCharge)}>Copiar mensagem de cobrança</button>
      </div>

      {portalUrl ? (
        <p className="small" style={{ marginTop: 10 }}>
          Portal do cliente: <a href={portalUrl} target="_blank" rel="noreferrer">{portalUrl}</a>
        </p>
      ) : (
        <p className="small" style={{ marginTop: 10 }}>Sem link do portal gerado ainda.</p>
      )}
    </div>
  );
}
