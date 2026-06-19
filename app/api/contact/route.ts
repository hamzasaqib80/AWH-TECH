import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/server';
import { contactSchema } from '@/lib/validations/schemas';

// Rate limiting map (in-memory, rudimentary but effective for basic spam prevention)
const rateLimitMap = new Map<string, number>();

export async function POST(request: Request) {
  try {
    // Basic IP Rate limiting (1 request per 60 seconds)
    const ip = request.headers.get('x-forwarded-for') || 'anonymous';
    const now = Date.now();
    const lastRequest = rateLimitMap.get(ip);
    
    if (lastRequest && (now - lastRequest) < 60000) {
      return NextResponse.json({ error: 'Too many requests. Please wait a minute.' }, { status: 429 });
    }
    rateLimitMap.set(ip, now);

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
    }

    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }

    // Use admin client securely to insert into the database (we are strictly validating input first)
    const adminClient = await createAdminClient();
    
    const { error: insertError } = await adminClient.from('contact_messages')
      .insert({
        full_name: parsed.data.full_name,
        email: parsed.data.email,
        inquiry_type: parsed.data.inquiry_type,
        order_number: parsed.data.order_number || null,
        message: parsed.data.message,
        status: 'unread'
      });

    if (insertError) {
      console.error('[Contact Error]:', insertError);
      return NextResponse.json({ error: 'Failed to submit message. Please try again later.' }, { status: 500 });
    }

    return NextResponse.json({ success: true, message: 'Message sent successfully.' });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error('[Contact Unexpected Error]:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
