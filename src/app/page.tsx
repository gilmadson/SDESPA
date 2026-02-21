import { redirect } from 'next/navigation';
import { supabaseServer } from '@/lib/supabaseServer';

export default async function Home() {
  const supabase = supabaseServer();
  const { data } = await supabase.auth.getSession();

  if (data.session) {
    redirect('/dashboard');
  }

  redirect('/login');
}
