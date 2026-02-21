import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';

export const runtime = 'nodejs';

export async function POST(req: Request) {
  try {
    const sb = supabaseAdmin();
    const fd = await req.formData();

    const token = String(fd.get('token') || '');
    const kind = String(fd.get('kind') || 'GERAL');
    const file = fd.get('file');

    if (!token) return NextResponse.json({ error: 'Token ausente' }, { status: 400 });
    if (!file || typeof file === 'string') return NextResponse.json({ error: 'Arquivo ausente' }, { status: 400 });

    const { data: t } = await sb.from('portal_tokens').select('org_id, process_id, expires_at').eq('token', token).single();
    if (!t) return NextResponse.json({ error: 'Token inválido' }, { status: 404 });
    if (new Date(t.expires_at).getTime() < Date.now()) return NextResponse.json({ error: 'Token expirado' }, { status: 410 });

    const bucket = process.env.NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET || 'documents';
    const blob = file as Blob;
    const ext = (blob.type || 'application/octet-stream').split('/').pop() || 'bin';
    const path = `${t.org_id}/${t.process_id}/portal-${Date.now()}-${Math.random().toString(16).slice(2)}.${ext}`;

    const { error: upErr } = await sb.storage.from(bucket).upload(path, blob, {
      contentType: blob.type || 'application/octet-stream',
      upsert: false
    });
    if (upErr) return NextResponse.json({ error: upErr.message }, { status: 500 });

    const { error: dbErr } = await sb.from('documents').insert({
      org_id: t.org_id,
      process_id: t.process_id,
      kind,
      file_path: path,
      mime_type: blob.type || null,
      extracted_json: { uploaded_via: 'portal' }
    });
    if (dbErr) return NextResponse.json({ error: dbErr.message }, { status: 500 });

    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message ?? 'Erro' }, { status: 500 });
  }
}
