import { NextResponse } from 'next/server';
import { PDFDocument, StandardFonts } from 'pdf-lib';

export const runtime = 'nodejs';

type Body = {
  outorgante: { nome: string; cpf: string; rg?: string; endereco?: string };
  outorgado: { nome: string; cpf: string };
  servico: string; // ex.: Transferência / Baixa de gravame / Retirada CNH impressa
  veiculo?: { placa?: string; renavam?: string; chassi?: string };
  observacoes?: string;
};

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Body;

    if (!body?.outorgante?.nome || !body?.outorgante?.cpf || !body?.outorgado?.nome || !body?.outorgado?.cpf || !body?.servico) {
      return NextResponse.json({ error: 'Campos obrigatórios ausentes' }, { status: 400 });
    }

    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage([595.28, 841.89]); // A4
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const bold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

    const margin = 50;
    let y = 800;

    const draw = (text: string, size = 11, isBold = false) => {
      page.drawText(text, { x: margin, y, size, font: isBold ? bold : font });
      y -= size + 6;
    };

    draw('PROCURAÇÃO (RASCUNHO PARA TESTE)', 14, true);
    draw('Atenção: para uso real, substitua pelo modelo oficial e siga as exigências do DETRAN-PE (firma reconhecida, procuração específica etc.).', 9);
    y -= 10;

    draw(`OUTORGANTE: ${body.outorgante.nome}`, 11, true);
    draw(`CPF: ${body.outorgante.cpf}   RG: ${body.outorgante.rg ?? '—'}`);
    draw(`Endereço: ${body.outorgante.endereco ?? '—'}`);
    y -= 6;

    draw(`OUTORGADO (DESPACHANTE): ${body.outorgado.nome}`, 11, true);
    draw(`CPF: ${body.outorgado.cpf}`);
    y -= 6;

    draw('PODERES:', 11, true);
    draw(`O outorgante nomeia o outorgado para representá-lo perante o DETRAN/órgãos correlatos, especificamente para: ${body.servico}.`, 11);
    y -= 6;

    if (body.veiculo) {
      draw('IDENTIFICAÇÃO DO VEÍCULO:', 11, true);
      draw(`Placa: ${body.veiculo.placa ?? '—'}   Renavam: ${body.veiculo.renavam ?? '—'}`);
      draw(`Chassi: ${body.veiculo.chassi ?? '—'}`);
      y -= 6;
    }

    if (body.observacoes) {
      draw('OBSERVAÇÕES:', 11, true);
      const lines = body.observacoes.match(/.{1,90}/g) || [];
      for (const line of lines) draw(line, 10);
      y -= 6;
    }

    y -= 20;
    draw('Local e data: ________________________________', 11);
    y -= 12;
    draw('Assinatura do Outorgante: __________________________________________', 11);
    y -= 20;
    draw('Reconhecimento de firma em cartório: ( ) por semelhança  ( ) por autenticidade', 11);

    const bytes = await pdfDoc.save();
    return new NextResponse(bytes, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': 'attachment; filename="procuracao.pdf"'
      }
    });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message ?? 'Erro' }, { status: 500 });
  }
}
