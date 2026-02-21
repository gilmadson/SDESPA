import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Despachante MVP',
  description: 'MVP para despachantes (Transferência, CNH, Gravame)'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        <div className="container">{children}</div>
      </body>
    </html>
  );
}
