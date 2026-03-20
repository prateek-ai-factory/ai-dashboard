'use client';

import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  Factory as FactoryIcon, GitBranch, Lightbulb, BookOpen, Package, 
  Wrench, Plug, FileText, TrendingUp, Clock, 
  CheckCircle, AlertCircle, XCircle, ChevronRight,
  Bell, Settings, Home, BarChart2, Inbox, RefreshCw, Loader2
} from 'lucide-react';
import { 
  supabase, 
  getFactories, 
  getAgents, 
  getPendingIdeas, 
  getDashboardSummary,
  approveIdea,
  rejectIdea,
  subscribeToIdeas,
  type Factory,
  type Idea,
  type DashboardSummary
} from '@/lib/supabase';

// Factory icon mapping
const factoryIcons: Record<string, React.ElementType> = {
  'github-issues': GitBranch,
  'startup-ideas': Lightbulb,
  'research-papers': BookOpen,
  'open-source': Package,
  'developer-tools': Wrench,
  'api-integrations': Plug,
  'content-products': FileText,
};

const factoryColors: Record<string, { text: string; bg: string }> = {
  'github-issues': { text: 'text-purple-400', bg: 'bg-purple-500/20' },
  'startup-ideas': { text: 'text-yellow-400', bg: 'bg-yellow-500/20' },
  'research-papers': { text: 'text-blue-400', bg: 'bg-blue-500/20' },
  'open-source': { text: 'text-green-400', bg: 'bg-green-500/20' },
  'developer-tools': { text: 'text-orange-400', bg: 'bg-orange-500/20' },
  'api-integrations': { text: 'text-pink-400', bg: 'bg-pink-500/20' },
  'content-products': { text: 'text-cyan-400', bg: 'bg-cyan-500/20' },
};

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState<'home' | 'inbox' | 'factories' | 'stats'>('home');
  const queryClient = useQueryClient();

  // Fetch factories
  const { data: factories = [], isLoading: factoriesLoading, refetch: refetchFactories } = useQuery({
    queryKey: ['factories'],
    queryFn: getFactories,
  });

  // Fetch pending ideas
  const { data: pendingIdeas = [], isLoading: ideasLoading, refetch: refetchIdeas } = useQuery({
    queryKey: ['pending-ideas'],
    queryFn: getPendingIdeas,
  });

  // Fetch dashboard summary
  const { data: summary, isLoading: summaryLoading } = useQuery({
    queryKey: ['dashboard-summary'],
    queryFn: getDashboardSummary,
  });

  // Real-time subscription for ideas
  useEffect(() => {
    const channel = subscribeToIdeas((idea) => {
      queryClient.invalidateQueries({ queryKey: ['pending-ideas'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-summary'] });
    });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [queryClient]);

  // Approve mutation
  const approveMutation = useMutation({
    mutationFn: ({ id, rationale }: { id: string; rationale: string }) => 
      approveIdea(id, rationale),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pending-ideas'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-summary'] });
    },
  });

  // Reject mutation
  const rejectMutation = useMutation({
    mutationFn: ({ id, rationale }: { id: string; rationale: string }) => 
      rejectIdea(id, rationale),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pending-ideas'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-summary'] });
    },
  });

  const handleRefresh = () => {
    refetchFactories();
    refetchIdeas();
    queryClient.invalidateQueries({ queryKey: ['dashboard-summary'] });
  };

  const isLoading = factoriesLoading || ideasLoading || summaryLoading;

  return (
    <div className="min-h-screen pb-20 md:pb-0">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-dark-950/95 backdrop-blur-lg border-b border-dark-800 safe-top">
        <div className="px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-blue-600 flex items-center justify-center">
              <FactoryIcon className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-lg">AI Org Factory</h1>
              <p className="text-xs text-dark-400">CEO Dashboard</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={handleRefresh}
              className="p-2 hover:bg-dark-800 rounded-lg"
              disabled={isLoading}
            >
              <RefreshCw className={`w-5 h-5 text-dark-400 ${isLoading ? 'animate-spin' : ''}`} />
            </button>
            <button className="p-2 hover:bg-dark-800 rounded-lg relative">
              <Bell className="w-5 h-5 text-dark-400" />
              {pendingIdeas.length > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
              )}
            </button>
            <button className="p-2 hover:bg-dark-800 rounded-lg">
              <Settings className="w-5 h-5 text-dark-400" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="px-4 py-4 max-w-4xl mx-auto">
        {activeTab === 'home' && (
          <div className="space-y-6 animate-slide-up">
            {/* Quick Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <StatCard 
                label="Pending Review" 
                value={summary?.pending_ideas?.toString() || '0'} 
                change={pendingIdeas.length > 0 ? `${pendingIdeas.length} awaiting` : 'All clear'}
                color="text-yellow-400"
                loading={summaryLoading}
              />
              <StatCard 
                label="Active Projects" 
                value={summary?.active_projects?.toString() || '0'} 
                change={`${summary?.shipped_projects || 0} shipped`}
                color="text-green-400"
                loading={summaryLoading}
              />
              <StatCard 
                label="Active Agents" 
                value={summary?.working_agents?.toString() || '0'} 
                change={`of ${summary?.total_agents || 0} total`}
                color="text-blue-400"
                loading={summaryLoading}
              />
              <StatCard 
                label="This Month" 
                value="$0" 
                change="Free tier"
                color="text-purple-400"
                loading={false}
              />
            </div>

            {/* Pending Approvals */}
            <section>
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-semibold text-lg">Pending Your Approval</h2>
                <span className="badge badge-warning">{pendingIdeas.length} items</span>
              </div>
              {ideasLoading ? (
                <div className="card flex items-center justify-center py-8">
                  <Loader2 className="w-6 h-6 animate-spin text-dark-400" />
                </div>
              ) : pendingIdeas.length === 0 ? (
                <div className="card text-center py-8">
                  <CheckCircle className="w-12 h-12 text-green-400 mx-auto mb-2" />
                  <p className="text-dark-400">No pending approvals!</p>
                  <p className="text-sm text-dark-500">The factories are working autonomously.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {pendingIdeas.slice(0, 3).map((idea) => (
                    <ApprovalCard key={idea.id} idea={idea} factories={factories} />
                  ))}
                  {pendingIdeas.length > 3 && (
                    <button 
                      onClick={() => setActiveTab('inbox')}
                      className="w-full text-center text-sm text-primary-400 hover:text-primary-300 py-2"
                    >
                      View all {pendingIdeas.length} pending items →
                    </button>
                  )}
                </div>
              )}
            </section>

            {/* Factory Status Quick View */}
            <section>
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-semibold text-lg">Factory Status</h2>
                <button 
                  onClick={() => setActiveTab('factories')}
                  className="text-sm text-primary-400 hover:text-primary-300"
                >
                  View all →
                </button>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                {factories.map((factory) => (
                  <FactoryQuickCard key={factory.id} factory={factory} />
                ))}
              </div>
            </section>
          </div>
        )}

        {activeTab === 'inbox' && (
          <div className="space-y-4 animate-slide-up">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-lg">Approval Queue</h2>
              <span className="text-sm text-dark-400">{pendingIdeas.length} pending</span>
            </div>
            {ideasLoading ? (
              <div className="card flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-dark-400" />
              </div>
            ) : pendingIdeas.length === 0 ? (
              <div className="card text-center py-12">
                <CheckCircle className="w-16 h-16 text-green-400 mx-auto mb-3" />
                <p className="text-lg font-medium">Inbox Zero!</p>
                <p className="text-dark-400">No ideas pending your approval.</p>
              </div>
            ) : (
              pendingIdeas.map((idea) => (
                <DetailedApprovalCard 
                  key={idea.id} 
                  idea={idea} 
                  factories={factories}
                  onApprove={(rationale) => approveMutation.mutate({ id: idea.id, rationale })}
                  onReject={(rationale) => rejectMutation.mutate({ id: idea.id, rationale })}
                  isLoading={approveMutation.isPending || rejectMutation.isPending}
                />
              ))
            )}
          </div>
        )}

        {activeTab === 'factories' && (
          <div className="space-y-4 animate-slide-up">
            <h2 className="font-semibold text-lg">Factory Status</h2>
            {factoriesLoading ? (
              <div className="card flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-dark-400" />
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {factories.map((factory) => (
                  <FactoryCard key={factory.id} factory={factory} />
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'stats' && (
          <div className="space-y-6 animate-slide-up">
            <h2 className="font-semibold text-lg">Analytics</h2>
            
            {/* Metrics Overview */}
            <div className="card">
              <h3 className="font-medium mb-4">Organization Summary</h3>
              <div className="grid grid-cols-2 gap-4">
                <MetricRow label="Total Factories" value={summary?.total_factories?.toString() || '0'} />
                <MetricRow label="Active Factories" value={summary?.active_factories?.toString() || '0'} />
                <MetricRow label="Total Agents" value={summary?.total_agents?.toString() || '0'} />
                <MetricRow label="Working Agents" value={summary?.working_agents?.toString() || '0'} />
                <MetricRow label="Pending Ideas" value={summary?.pending_ideas?.toString() || '0'} />
                <MetricRow label="Approved Ideas" value={summary?.approved_ideas?.toString() || '0'} />
                <MetricRow label="Active Projects" value={summary?.active_projects?.toString() || '0'} />
                <MetricRow label="Shipped Projects" value={summary?.shipped_projects?.toString() || '0'} />
              </div>
            </div>

            {/* Cost Tracking */}
            <div className="card">
              <h3 className="font-medium mb-4">Cost This Month</h3>
              <div className="space-y-3">
                <CostRow service="Claude API" cost="$0.00" limit="Testing with Pro" usage={0} />
                <CostRow service="Supabase" cost="$0.00" limit="500MB free" usage={2} />
                <CostRow service="Vercel" cost="$0.00" limit="100GB free" usage={0} />
                <CostRow service="Upstash" cost="$0.00" limit="10K/day free" usage={0} />
              </div>
              <div className="mt-4 pt-4 border-t border-dark-700">
                <div className="flex justify-between items-center">
                  <span className="font-medium">Total</span>
                  <span className="text-2xl font-bold text-green-400">$0.00</span>
                </div>
                <p className="text-xs text-dark-500 mt-1">
                  All services running on free tier
                </p>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="mobile-nav safe-bottom">
        <div className="flex items-center justify-around">
          <NavButton 
            icon={Home} 
            label="Home" 
            active={activeTab === 'home'} 
            onClick={() => setActiveTab('home')} 
          />
          <NavButton 
            icon={Inbox} 
            label="Inbox" 
            active={activeTab === 'inbox'} 
            onClick={() => setActiveTab('inbox')}
            badge={pendingIdeas.length || undefined}
          />
          <NavButton 
            icon={FactoryIcon} 
            label="Factories" 
            active={activeTab === 'factories'} 
            onClick={() => setActiveTab('factories')} 
          />
          <NavButton 
            icon={BarChart2} 
            label="Stats" 
            active={activeTab === 'stats'} 
            onClick={() => setActiveTab('stats')} 
          />
        </div>
      </nav>
    </div>
  );
}

// Components

function StatCard({ label, value, change, color, loading }: { 
  label: string; 
  value: string; 
  change: string;
  color: string;
  loading?: boolean;
}) {
  return (
    <div className="card">
      <p className="text-xs text-dark-400 mb-1">{label}</p>
      {loading ? (
        <div className="h-8 w-12 bg-dark-700 animate-pulse rounded" />
      ) : (
        <p className={`text-2xl font-bold ${color}`}>{value}</p>
      )}
      <p className="text-xs text-dark-500">{change}</p>
    </div>
  );
}

function ApprovalCard({ idea, factories }: { idea: Idea; factories: Factory[] }) {
  const factory = factories.find(f => f.id === idea.factory_id);
  const factoryName = factory?.name || 'Unknown';
  const timeAgo = getTimeAgo(idea.created_at);
  
  return (
    <div className="card card-hover flex items-center gap-3">
      <div className="flex-1 min-w-0">
        <p className="font-medium truncate">{idea.title}</p>
        <div className="flex items-center gap-2 mt-1">
          <span className="text-xs text-dark-400">{factoryName}</span>
          <span className="text-xs text-dark-600">•</span>
          <span className="text-xs text-dark-400">{timeAgo}</span>
        </div>
      </div>
      <div className="flex items-center gap-2">
        {idea.final_score && (
          <span className={`text-lg font-bold ${
            idea.final_score >= 85 ? 'text-green-400' : 
            idea.final_score >= 70 ? 'text-yellow-400' : 'text-red-400'
          }`}>
            {Math.round(idea.final_score)}
          </span>
        )}
        <ChevronRight className="w-5 h-5 text-dark-500" />
      </div>
    </div>
  );
}

function DetailedApprovalCard({ 
  idea, 
  factories,
  onApprove,
  onReject,
  isLoading
}: { 
  idea: Idea; 
  factories: Factory[];
  onApprove: (rationale: string) => void;
  onReject: (rationale: string) => void;
  isLoading?: boolean;
}) {
  const factory = factories.find(f => f.id === idea.factory_id);
  const factoryName = factory?.name || 'Unknown';
  const timeAgo = getTimeAgo(idea.created_at);
  
  return (
    <div className="card space-y-4">
      <div>
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-medium">{idea.title}</h3>
          {idea.final_score && (
            <span className={`text-xl font-bold ${
              idea.final_score >= 85 ? 'text-green-400' : 
              idea.final_score >= 70 ? 'text-yellow-400' : 'text-red-400'
            }`}>
              {Math.round(idea.final_score)}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2 mt-1">
          <span className="badge badge-info">{factoryName}</span>
          <span className="text-xs text-dark-400">{timeAgo}</span>
          {idea.source && (
            <>
              <span className="text-xs text-dark-600">•</span>
              <span className="text-xs text-dark-400">via {idea.source}</span>
            </>
          )}
        </div>
      </div>
      
      {idea.description && (
        <p className="text-sm text-dark-300">{idea.description}</p>
      )}

      {/* Scores breakdown */}
      {idea.scores && Object.keys(idea.scores).length > 0 && (
        <div className="grid grid-cols-2 gap-2 text-xs">
          {Object.entries(idea.scores).map(([key, value]) => (
            <div key={key} className="flex justify-between">
              <span className="text-dark-400 capitalize">{key.replace(/_/g, ' ')}</span>
              <span className="font-medium">{value}/100</span>
            </div>
          ))}
        </div>
      )}

      {idea.recommendation && (
        <div className={`text-sm px-3 py-2 rounded-lg ${
          idea.recommendation === 'approve' ? 'bg-green-500/20 text-green-400' :
          idea.recommendation === 'review' ? 'bg-yellow-500/20 text-yellow-400' :
          'bg-red-500/20 text-red-400'
        }`}>
          AI Recommendation: <span className="font-medium capitalize">{idea.recommendation}</span>
          {idea.confidence && ` (${Math.round(idea.confidence * 100)}% confidence)`}
        </div>
      )}
      
      <div className="pt-3 border-t border-dark-700 flex gap-2">
        <button 
          onClick={() => onApprove('CEO approved - proceed with development')}
          disabled={isLoading}
          className="btn-success flex-1 flex items-center justify-center gap-2"
        >
          {isLoading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <CheckCircle className="w-4 h-4" />
          )}
          Approve
        </button>
        <button 
          onClick={() => onReject('CEO rejected - does not align with strategy')}
          disabled={isLoading}
          className="btn-danger flex-1 flex items-center justify-center gap-2"
        >
          {isLoading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <XCircle className="w-4 h-4" />
          )}
          Reject
        </button>
      </div>
    </div>
  );
}

function FactoryQuickCard({ factory }: { factory: Factory }) {
  const Icon = factoryIcons[factory.slug] || FactoryIcon;
  const colors = factoryColors[factory.slug] || { text: 'text-gray-400', bg: 'bg-gray-500/20' };
  const isActive = factory.status === 'active';
  
  return (
    <div className={`p-3 rounded-lg bg-dark-800 flex items-center gap-2 ${!isActive && 'opacity-50'}`}>
      <div className={`w-8 h-8 rounded-lg ${colors.bg} flex items-center justify-center`}>
        <Icon className={`w-4 h-4 ${colors.text}`} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium truncate">{factory.name.replace(' Factory', '')}</p>
        <p className={`text-[10px] ${isActive ? 'text-green-400' : 'text-dark-500'}`}>
          {isActive ? '● Active' : '○ Offline'}
        </p>
      </div>
    </div>
  );
}

function FactoryCard({ factory }: { factory: Factory }) {
  const Icon = factoryIcons[factory.slug] || FactoryIcon;
  const colors = factoryColors[factory.slug] || { text: 'text-gray-400', bg: 'bg-gray-500/20' };
  const isActive = factory.status === 'active';
  
  return (
    <div className={`card card-hover flex items-center gap-3 ${!isActive && 'opacity-50'}`}>
      <div className={`w-10 h-10 rounded-lg ${colors.bg} flex items-center justify-center`}>
        <Icon className={`w-5 h-5 ${colors.text}`} />
      </div>
      <div className="flex-1">
        <p className="font-medium">{factory.name}</p>
        <p className="text-xs text-dark-400">
          {factory.description || (isActive ? 'Active and processing' : 'Coming Soon')}
        </p>
        {factory.last_run_at && (
          <p className="text-xs text-dark-500 mt-1">
            Last run: {getTimeAgo(factory.last_run_at)}
          </p>
        )}
      </div>
      <span className={`badge ${
        factory.status === 'active' ? 'badge-success' : 
        factory.status === 'maintenance' ? 'badge-warning' : 'badge-neutral'
      }`}>
        {factory.status === 'active' ? 'Online' : 
         factory.status === 'maintenance' ? 'Maintenance' : 'Offline'}
      </span>
    </div>
  );
}

function NavButton({ icon: Icon, label, active, onClick, badge }: {
  icon: React.ElementType;
  label: string;
  active: boolean;
  onClick: () => void;
  badge?: number;
}) {
  return (
    <button 
      onClick={onClick}
      className={`flex flex-col items-center gap-1 py-1 px-3 rounded-lg relative transition-colors ${
        active ? 'text-primary-400' : 'text-dark-400'
      }`}
    >
      <Icon className="w-5 h-5" />
      <span className="text-xs">{label}</span>
      {badge !== undefined && badge > 0 && (
        <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full text-xs flex items-center justify-center text-white">
          {badge > 9 ? '9+' : badge}
        </span>
      )}
    </button>
  );
}

function MetricRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between items-center">
      <span className="text-dark-400 text-sm">{label}</span>
      <span className="font-semibold tabular-nums">{value}</span>
    </div>
  );
}

function CostRow({ service, cost, limit, usage }: { 
  service: string; 
  cost: string; 
  limit: string;
  usage: number;
}) {
  return (
    <div>
      <div className="flex justify-between items-center mb-1">
        <span className="text-sm">{service}</span>
        <span className="text-sm font-medium">{cost}</span>
      </div>
      <div className="flex items-center gap-2">
        <div className="flex-1 h-2 bg-dark-700 rounded-full overflow-hidden">
          <div 
            className={`h-full rounded-full ${
              usage < 50 ? 'bg-green-500' : 
              usage < 80 ? 'bg-yellow-500' : 'bg-red-500'
            }`}
            style={{ width: `${usage}%` }}
          />
        </div>
        <span className="text-xs text-dark-500 whitespace-nowrap">{limit}</span>
      </div>
    </div>
  );
}

// Utility functions
function getTimeAgo(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);
  
  if (seconds < 60) return 'Just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
  return date.toLocaleDateString();
}
