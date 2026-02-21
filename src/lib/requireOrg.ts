import { redirect } from 'next/navigation';
import { supabaseServer } from '@/lib/supabaseServer';

export async function requireOrg() {
  const supabase = supabaseServer();
  const { data: sessionData } = await supabase.auth.getSession();
  if (!sessionData.session) redirect('/login');

  const { data: memberships, error } = await supabase
    .from('memberships')
    .select('org_id, organizations(name)')
    .limit(1);

  if (error) throw error;
  if (!memberships || memberships.length === 0) redirect('/onboarding');

  const org = memberships[0].organizations as any;
  return { orgId: memberships[0].org_id as string, orgName: org?.name as string, supabase };
}
