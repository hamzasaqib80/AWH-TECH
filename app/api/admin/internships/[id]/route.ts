import { createClient, createAdminClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userClient = await createClient();
    const { data: { user } } = await userClient.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    const { data: profileRaw } = await userClient
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    const profile = profileRaw as { role: string } | null;

    if (profile?.role !== 'admin') {
      return NextResponse.json({ error: 'Permission denied' }, { status: 403 });
    }

    const { id } = await params;
    const adminClient = await createAdminClient();

  // Delete internship projects first
  await adminClient.from('internship_projects').delete().eq('internship_id', id);
  // Then delete the internship
  const { error } = await adminClient.from('internships').delete().eq('id', id);

  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('[Admin Internship Delete Error]:', error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
