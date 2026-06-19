import { createServerClient } from '@supabase/ssr';
import { createClient as createSupabaseClient, type SupabaseClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';
import type { Database } from '@/types/database.types';

export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // The `setAll` method is called from a Server Component.
            // This can be ignored if middleware refreshes user sessions.
          }
        },
      },
    }
  );
}

export async function createAdminClient() {
  return createSupabaseClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}

export async function checkProfileCompletion(supabase: SupabaseClient<Database>, userId: string) {
  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, phone, cnic, city, university, degree_title, current_semester')
    .eq('id', userId)
    .single();

  if (!profile) return false;

  const requiredFields = ['full_name', 'phone', 'cnic', 'city', 'university', 'degree_title', 'current_semester'] as const;
  const missingFields = requiredFields.filter(f => {
    const val = profile[f as keyof typeof profile];
    return !val && val !== 0;
  });

  return missingFields.length === 0;
}
