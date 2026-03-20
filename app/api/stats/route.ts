import { NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  try {
    const supabase = createServerClient();

    // Fetch all stats in parallel
    const [
      factoriesResult,
      agentsResult,
      ideasResult,
      projectsResult,
      costsResult,
    ] = await Promise.all([
      supabase.from('factories').select('status'),
      supabase.from('agents').select('status'),
      supabase.from('ideas').select('status'),
      supabase.from('projects').select('status'),
      supabase.from('cost_records').select('cost_usd'),
    ]);

    // Process factories
    const factories = factoriesResult.data || [];
    const activeFactories = factories.filter(f => f.status === 'active').length;

    // Process agents
    const agents = agentsResult.data || [];
    const workingAgents = agents.filter(a => a.status === 'working').length;

    // Process ideas
    const ideas = ideasResult.data || [];
    const ideaStats = {
      total: ideas.length,
      pendingReview: ideas.filter(i => i.status === 'pending_review').length,
      approved: ideas.filter(i => i.status === 'approved' || i.status === 'building' || i.status === 'shipped').length,
      rejected: ideas.filter(i => i.status === 'rejected').length,
    };

    // Process projects
    const projects = projectsResult.data || [];
    const projectStats = {
      active: projects.filter(p => ['planning', 'designing', 'building', 'testing', 'shipping'].includes(p.status)).length,
      shipped: projects.filter(p => p.status === 'shipped').length,
    };

    // Calculate total costs
    const costs = costsResult.data || [];
    const totalCostUSD = costs.reduce((sum, c) => sum + (c.cost_usd || 0), 0);

    return NextResponse.json({
      totalIdeas: ideaStats.total,
      pendingReview: ideaStats.pendingReview,
      approved: ideaStats.approved,
      rejected: ideaStats.rejected,
      activeProjects: projectStats.active,
      shippedProjects: projectStats.shipped,
      totalCostUSD: Math.round(totalCostUSD * 100) / 100,
      activeFactories,
      workingAgents,
      totalFactories: factories.length,
      totalAgents: agents.length,
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    return NextResponse.json(
      { error: 'Failed to fetch stats' },
      { status: 500 }
    );
  }
}
