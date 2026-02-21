'use client';

import { useRouter } from 'next/navigation';
import { supabaseBrowser } from '@/lib/supabaseBrowser';

export function LogoutButton() {
  const supabase = supabaseBrowser();
  const router = useRouter();

  return (
    <button
      className="secondary"
      type="button"
      onClick={async () => {
        await supabase.auth.signOut();
        router.push('/login');
        router.refresh();
      }}
    >
      Sair
    </button>
  );
}
