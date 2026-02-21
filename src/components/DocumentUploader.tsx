'use client';

import { useState } from 'react';
import { supabaseBrowser } from '@/lib/supabaseBrowser';
import { extractTextFromPdf, parseCrlvLike, parseCnhLike } from '@/lib/pdfExtract';

export function DocumentUploader({
  orgId,
  processId,
  onUploaded
}: {
  orgId: string;
  processId: string;
  onUploaded?: () => void;
}) {
  const supabase = supabaseBrowser();
  const bucket = process.env.NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET || 'documents';

  const [kind, setKind] = useState('GERAL');
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [extracted, setExtracted] = useState<any>(null);
  const [msg, setMsg] = useState<string | null>(null);

  async function extract() {
    if (!file) return;
    setMsg(null);
    setLoading(true);
    try {
      const text = await extractTextFromPdf(file);
      if (kind === 'CRLV') setExtracted(parseCrlvLike(text));
      else if (kind === 'CNH') setExtracted(parseCnhLike(text));
      else setExtracted({ ok: true, chars: text.length });
    } catch (e: any) {
      setMsg(e?.message ?? 'Falha ao extrair texto');
    } finally {
      setLoading(false);
    }
  }

  async function upload() {
    if (!file) return;
    setMsg(null);
    setLoading(true);

    try {
      const ext = file.name.split('.').pop() || 'bin';
      const path = `${orgId}/${processId}/${Date.now()}-${Math.random().toString(16).slice(2)}.${ext}`;

      const { error: upErr } = await supabase.storage.from(bucket).upload(path, file, {
        contentType: file.type,
        upsert: false
      });
      if (upErr) throw upErr;

      const { error: dbErr } = await supabase.from('documents').insert({
        org_id: orgId,
        process_id: processId,
        kind,
        file_path: path,
        mime_type: file.type || null,
        extracted_json: extracted || null
      });
      if (dbErr) throw dbErr;

      setFile(null);
      setExtracted(null);
      onUploaded?.();
    } catch (e: any) {
      setMsg(e?.message ?? 'Falha ao enviar');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card">
      <h3>Documentos</h3>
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
          <label>Arquivo (PDF recomendado)</label>
          <input type="file" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
        </div>
      </div>

      <div className="row" style={{ marginTop: 12 }}>
        <button type="button" className="secondary" onClick={extract} disabled={!file || loading}>
          Extrair dados (PDF texto)
        </button>
        <button type="button" onClick={upload} disabled={!file || loading}>
          Enviar
        </button>
      </div>

      {extracted && (
        <>
          <hr />
          <pre className="small" style={{ whiteSpace: 'pre-wrap' }}>{JSON.stringify(extracted, null, 2)}</pre>
        </>
      )}

      {msg && (
        <>
          <hr />
          <p className="small">{msg}</p>
        </>
      )}

      <p className="small" style={{ marginTop: 10 }}>
        Observação: a extração funciona melhor em PDFs com texto embutido (não imagem). Se for imagem, precisa OCR (não incluso no MVP).
      </p>
    </div>
  );
}
