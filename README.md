# Despachante MVP (Supabase + Vercel)

Objetivo: colocar um MVP **funcional para teste com clientes**, pagando **zero** até validar (Supabase Free + Vercel Free).

## 1) Criar o banco (Supabase)

1. Crie um projeto no Supabase.
2. Ative **Auth** com **Email/Password**.
3. No **SQL Editor**, execute:
   - `supabase/schema.sql`
   - Crie um bucket no **Storage** chamado `documents` (recomendado: **private**)
   - Execute `supabase/storage_policies.sql`

## 2) Variáveis de ambiente

Copie `.env.example` para `.env.local` e preencha:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (somente servidor; no Vercel, **não** marque como public)
- `NEXT_PUBLIC_APP_BASE_URL` (no Vercel, sua URL)

## 3) Rodar local

```bash
pnpm i
pnpm dev
```

Abra `http://localhost:3000`.

## 4) Deploy (Vercel Free)

1. Suba este repositório no GitHub.
2. Importe no Vercel.
3. Configure as env vars acima no Vercel.
4. Deploy.

## 5) Fluxo do MVP

1. **Login** (cria conta).
2. **Onboarding**: cria 1 empresa (org) e amarra o usuário.
3. **Novo processo**: cria cliente + veículo + processo + checklist padrão.
4. **Processo**:
   - Atualiza status
   - Marca checklist
   - Gera link do **Portal do Cliente** (copia)
   - Upload de documentos (bucket `documents`)
   - Gera PDF rascunho de procuração (para teste)
5. **Portal do Cliente**:
   - Cliente acompanha status/checklist
   - Cliente envia documentos via link (upload via API server-side)

## Observações importantes (pontos cegos / riscos)

- **Procuração**: o PDF gerado é **rascunho para teste**. Para uso real, substitua pelo modelo oficial do DETRAN-PE e valide poderes/termos (jurídico).
- **Leitura de PDF**: extração funciona melhor com PDF que tenha **texto** (não imagem). Se for imagem, precisa OCR (não incluso).
- **Storage**: as políticas usam o padrão de pasta `<org_id>/...` para restringir acesso por empresa.

## Próximos incrementos (após o teste)

- Cobrança por etapa (parcelas, recibo, status de pagamento)
- Histórico/auditoria do processo
- Integração WhatsApp (disparo e registro)
- Importação/extração robusta CNH/CRLV (incluindo OCR)
- Multiusuário (convidar membro) com papéis

