import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import MessagesManager from '@/components/admin/MessagesManager';

export const metadata = {
  title: 'Contact Inbox — Admin',
};

export const dynamic = 'force-dynamic';

export default async function AdminMessagesPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  const { data: profileRaw } = await supabase.from('profiles').select('role').eq('id', user.id).single();
  const profile = profileRaw as { role: string } | null;
  if (!profile || profile.role !== 'admin') redirect('/dashboard');

  return <MessagesManager />;
}
