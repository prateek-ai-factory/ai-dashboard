import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Server-side client with service role (for API routes)
export function createServerClient() {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
  return createClient(supabaseUrl, serviceKey);
}

// Types
export type FactoryStatus = 'active' | 'inactive' | 'maintenance';
export type AgentStatus = 'idle' | 'working' | 'error' | 'disabled';
export type IdeaStatus = 
  | 'discovered' 
  | 'screening' 
  | 'analyzing' 
  | 'pending_review' 
  | 'approved' 
  | 'rejected' 
  | 'building' 
  | 'shipped' 
  | 'archived';
export type Decision = 'approved' | 'rejected' | 'needs_info';

export interface Factory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  status: FactoryStatus;
  config: Record<string, unknown>;
  schedule_cron: string | null;
  last_run_at: string | null;
  next_run_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Agent {
  id: string;
  factory_id: string | null;
  name: string;
  role: string;
  type: string;
  status: AgentStatus;
  config: Record<string, unknown>;
  last_active_at: string | null;
  tasks_completed: number;
  error_count: number;
  created_at: string;
  updated_at: string;
}

export interface Idea {
  id: string;
  factory_id: string | null;
  title: string;
  description: string | null;
  source: string;
  source_url: string | null;
  status: IdeaStatus;
  scores: Record<string, number>;
  final_score: number | null;
  confidence: number | null;
  recommendation: 'reject' | 'review' | 'approve' | null;
  decision: Decision | null;
  decision_rationale: string | null;
  decided_by: string;
  decided_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface DashboardSummary {
  total_factories: number;
  active_factories: number;
  total_agents: number;
  working_agents: number;
  pending_ideas: number;
  approved_ideas: number;
  active_projects: number;
  shipped_projects: number;
  running_tasks: number;
  failed_tasks: number;
}

// Query helpers
export async function getFactories(): Promise<Factory[]> {
  const { data, error } = await supabase
    .from('factories')
    .select('*')
    .order('created_at');
  
  if (error) throw error;
  return data || [];
}

export async function getAgents(factoryId?: string): Promise<Agent[]> {
  let query = supabase.from('agents').select('*');
  
  if (factoryId) {
    query = query.eq('factory_id', factoryId);
  }
  
  const { data, error } = await query.order('created_at');
  if (error) throw error;
  return data || [];
}

export async function getPendingIdeas(): Promise<Idea[]> {
  const { data, error } = await supabase
    .from('ideas')
    .select('*')
    .eq('status', 'pending_review')
    .order('final_score', { ascending: false });
  
  if (error) throw error;
  return data || [];
}

export async function getDashboardSummary(): Promise<DashboardSummary> {
  const { data, error } = await supabase
    .from('dashboard_summary')
    .select('*')
    .single();
  
  if (error) {
    // View might not exist yet, return defaults
    return {
      total_factories: 0,
      active_factories: 0,
      total_agents: 0,
      working_agents: 0,
      pending_ideas: 0,
      approved_ideas: 0,
      active_projects: 0,
      shipped_projects: 0,
      running_tasks: 0,
      failed_tasks: 0,
    };
  }
  return data;
}

export async function approveIdea(ideaId: string, rationale: string): Promise<void> {
  const { error } = await supabase
    .from('ideas')
    .update({
      status: 'approved',
      decision: 'approved',
      decision_rationale: rationale,
      decided_by: 'ceo',
      decided_at: new Date().toISOString(),
    })
    .eq('id', ideaId);
  
  if (error) throw error;
}

export async function rejectIdea(ideaId: string, rationale: string): Promise<void> {
  const { error } = await supabase
    .from('ideas')
    .update({
      status: 'rejected',
      decision: 'rejected',
      decision_rationale: rationale,
      decided_by: 'ceo',
      decided_at: new Date().toISOString(),
    })
    .eq('id', ideaId);
  
  if (error) throw error;
}

export async function updateFactoryStatus(factoryId: string, status: FactoryStatus): Promise<void> {
  const { error } = await supabase
    .from('factories')
    .update({ status })
    .eq('id', factoryId);
  
  if (error) throw error;
}

// Real-time subscriptions
export function subscribeToIdeas(callback: (idea: Idea) => void) {
  return supabase
    .channel('ideas-changes')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'ideas' },
      (payload) => callback(payload.new as Idea)
    )
    .subscribe();
}

export function subscribeToFactories(callback: (factory: Factory) => void) {
  return supabase
    .channel('factories-changes')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'factories' },
      (payload) => callback(payload.new as Factory)
    )
    .subscribe();
}
