// Database types matching Supabase schema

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
export type Recommendation = 'reject' | 'review' | 'approve';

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

export interface IdeaScores {
  market_opportunity?: number;
  technical_feasibility?: number;
  differentiation?: number;
  effort_required?: number;
  revenue_potential?: number;
}

export interface AnalysisReport {
  chief: string;
  recommendation: Recommendation;
  score: number;
  key_points: string[];
  concerns: string[];
  analysis: string;
  analyzed_at: string;
}

export interface Idea {
  id: string;
  factory_id: string | null;
  title: string;
  description: string | null;
  source: string;
  source_url: string | null;
  source_id: string | null;
  raw_data: Record<string, unknown> | null;
  status: IdeaStatus;
  scores: IdeaScores;
  final_score: number | null;
  confidence: number | null;
  recommendation: Recommendation | null;
  analysis_reports: Record<string, AnalysisReport>;
  decision: Decision | null;
  decision_rationale: string | null;
  decided_by: string;
  decided_at: string | null;
  discovered_at: string;
  analyzed_at: string | null;
  created_at: string;
  updated_at: string;
  factory?: Factory;
}

export interface Project {
  id: string;
  idea_id: string | null;
  factory_id: string | null;
  name: string;
  description: string | null;
  status: string;
  repository_url: string | null;
  live_url: string | null;
  metrics: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface CostRecord {
  id: string;
  service: string;
  operation: string;
  tokens_input: number;
  tokens_output: number;
  cost_usd: number;
  factory_id: string | null;
  agent_id: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
}

// Dashboard summary stats
export interface DashboardStats {
  totalIdeas: number;
  pendingReview: number;
  approved: number;
  rejected: number;
  activeProjects: number;
  shippedProjects: number;
  totalCostUSD: number;
  activeFactories: number;
  workingAgents: number;
}
