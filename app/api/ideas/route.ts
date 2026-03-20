import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const supabase = createServerClient();
    const searchParams = request.nextUrl.searchParams;
    
    const status = searchParams.get('status');
    const factory_id = searchParams.get('factory_id');
    const limit = parseInt(searchParams.get('limit') || '50');

    let query = supabase
      .from('ideas')
      .select(`
        *,
        factory:factories(id, name, slug)
      `)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (status) {
      query = query.eq('status', status);
    }

    if (factory_id) {
      query = query.eq('factory_id', factory_id);
    }

    const { data: ideas, error } = await query;

    if (error) throw error;

    return NextResponse.json(ideas || []);
  } catch (error) {
    console.error('Error fetching ideas:', error);
    return NextResponse.json(
      { error: 'Failed to fetch ideas' },
      { status: 500 }
    );
  }
}
