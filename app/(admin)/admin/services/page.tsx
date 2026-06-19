import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import ServicesManager from '@/components/admin/ServicesManager';

export const metadata = {
  title: 'Manage Services — Admin',
};

export const dynamic = 'force-dynamic';

export default async function AdminServicesPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  const { data: profileRaw } = await supabase.from('profiles').select('role').eq('id', user.id).single();
  const profile = profileRaw as { role: string } | null;
  if (!profile || profile.role !== 'admin') redirect('/dashboard');

  return <ServicesManager />;
}
