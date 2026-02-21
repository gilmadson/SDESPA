import { cookies } from 'next/headers';
import { createServerActionClient } from '@supabase/auth-helpers-nextjs';

export function supabaseAction() {
  return createServerActionClient({ cookies });
}
