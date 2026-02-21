'use client';

import { useState } from 'react';

export function PortalLinkButton({ action, baseUrl }: { action: () => Promise<{ token: string }>; baseUrl: string }) {
  const [url, setUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function run() {
    setLoading(true);
    try {
      const { token } = await action();
      const full = `${baseUrl}/portal/${token}`;
      setUrl(full);
      await navigator.clipboard.writeText(full);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <button type="button" onClick={run} disabled={loading}>
        {loading ? 'Gerando…' : 'Gerar link do portal (copia)'}
      </button>
      {url && (
        <p className="small" style={{ marginTop: 8 }}>
          Link copiado: <a href={url} target="_blank" rel="noreferrer">{url}</a>
        </p>
      )}
    </div>
  );
}
