'use client';

import * as pdfjsLib from 'pdfjs-dist';
import workerSrc from 'pdfjs-dist/build/pdf.worker.mjs';

// @ts-ignore
(pdfjsLib as any).GlobalWorkerOptions.workerSrc = workerSrc;

export async function extractTextFromPdf(file: File): Promise<string> {
  const buf = await file.arrayBuffer();
  const pdf = await (pdfjsLib as any).getDocument({ data: buf }).promise;

  let text = '';
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const strings = content.items.map((it: any) => it.str).filter(Boolean);
    text += strings.join(' ') + '\n';
  }
  return text;
}

export function parseCrlvLike(text: string): { placa?: string; renavam?: string; chassi?: string } {
  const placa = text.match(/\b[A-Z]{3}\d[A-Z0-9]\d{2}\b/);
  const renavam = text.match(/\b\d{9,11}\b/);
  const chassi = text.match(/\b[A-HJ-NPR-Z0-9]{17}\b/);

  return {
    placa: placa?.[0],
    renavam: renavam?.[0],
    chassi: chassi?.[0]
  };
}

export function parseCnhLike(text: string): { cpf?: string; nome?: string } {
  const cpf = text.match(/\b\d{3}\.\d{3}\.\d{3}-\d{2}\b|\b\d{11}\b/);

  // Nome em CNH varia demais. MVP: tenta pegar sequência após "NOME".
  const nome = text.match(/NOME\s+([A-ZÁÉÍÓÚÂÊÔÃÕÇ ]{5,})\b/);

  return {
    cpf: cpf?.[0],
    nome: nome?.[1]?.trim()
  };
}
