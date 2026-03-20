import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase';
import type { Decision } from '@/types';

interface DecisionRequest {
  decision: Decision;
  rationale: string;
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = createServerClient();
    const body: DecisionRequest = await request.json();
    const { decision, rationale } = body;

    if (!decision || !['approved', 'rejected', 'needs_info'].includes(decision)) {
      return NextResponse.json(
        { error: 'Invalid decision. Must be: approved, rejected, or needs_info' },
        { status: 400 }
      );
    }

    // Update the idea with CEO decision
    const { data: idea, error: updateError } = await supabase
      .from('ideas')
      .update({
        decision,
        decision_rationale: rationale,
        decided_by: 'CEO',
        decided_at: new Date().toISOString(),
        status: decision === 'approved' ? 'approved' : 
                decision === 'rejected' ? 'rejected' : 'pending_review',
      })
      .eq('id', id)
      .select()
      .single();

    if (updateError) throw updateError;

    // Log the decision
    await supabase.from('decisions').insert({
      idea_id: id,
      decision,
      rationale,
      decided_by: 'CEO',
      context: {
        idea_title: idea.title,
        recommendation: idea.recommendation,
        final_score: idea.final_score,
      },
    });

    // If approved, create a project
    if (decision === 'approved') {
      await supabase.from('projects').insert({
        idea_id: id,
        factory_id: idea.factory_id,
        name: idea.title,
        description: idea.description,
        status: 'planning',
        metrics: {},
      });

      // Update idea status to building
      await supabase
        .from('ideas')
        .update({ status: 'building' })
        .eq('id', id);
    }

    return NextResponse.json({
      success: true,
      decision,
      idea_id: id,
      message: decision === 'approved' 
        ? 'Idea approved and project created' 
        : decision === 'rejected'
        ? 'Idea rejected'
        : 'More information requested',
    });
  } catch (error) {
    console.error('Error processing decision:', error);
    return NextResponse.json(
      { error: 'Failed to process decision' },
      { status: 500 }
    );
  }
}
