import { NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const supabase = createServerClient();
    
    const { data: factories, error } = await supabase
      .from('factories')
      .select(`
        *,
        agents:agents(id, name, role, status)
      `)
      .order('created_at', { ascending: true });

    if (error) throw error;

    return NextResponse.json(factories || []);
  } catch (error) {
    console.error('Error fetching factories:', error);
    return NextResponse.json(
      { error: 'Failed to fetch factories' },
      { status: 500 }
    );
  }
}
