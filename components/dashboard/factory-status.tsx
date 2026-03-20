'use client';

import { Factory, Agent } from '@/types';

interface FactoryWithAgents extends Factory {
  agents?: Agent[];
}

interface FactoryStatusProps {
  factories: FactoryWithAgents[];
  isLoading?: boolean;
}

const statusColors = {
  active: 'bg-emerald-500',
  inactive: 'bg-gray-500',
  maintenance: 'bg-amber-500',
};

const statusLabels = {
  active: 'Running',
  inactive: 'Offline',
  maintenance: 'Maintenance',
};

export function FactoryStatus({ factories, isLoading }: FactoryStatusProps) {
  if (isLoading) {
    return (
      <div className="rounded-xl border border-white/10 bg-white/5 p-4">
        <h3 className="text-sm font-semibold text-white/80">Factory Status</h3>
        <div className="mt-3 space-y-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-12 animate-pulse rounded-lg bg-white/10" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-white/10 bg-white/5 p-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-white/80">Factory Status</h3>
        <span className="text-xs text-white/40">
          {factories.filter(f => f.status === 'active').length}/{factories.length} active
        </span>
      </div>
      
      <div className="mt-3 space-y-2">
        {factories.map((factory) => {
          const workingAgents = factory.agents?.filter(a => a.status === 'working').length || 0;
          const totalAgents = factory.agents?.length || 0;
          
          return (
            <div
              key={factory.id}
              className="flex items-center gap-3 rounded-lg bg-white/5 p-3 transition-colors hover:bg-white/10"
            >
              <div className={`h-2 w-2 rounded-full ${statusColors[factory.status]}`} />
              
              <div className="flex-1 min-w-0">
                <p className="truncate text-sm font-medium text-white/90">
                  {factory.name.replace(' Factory', '')}
                </p>
                <p className="text-xs text-white/40">
                  {totalAgents > 0 
                    ? `${workingAgents}/${totalAgents} agents active`
                    : 'No agents assigned'
                  }
                </p>
              </div>
              
              <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${
                factory.status === 'active' 
                  ? 'bg-emerald-500/20 text-emerald-400'
                  : factory.status === 'maintenance'
                  ? 'bg-amber-500/20 text-amber-400'
                  : 'bg-gray-500/20 text-gray-400'
              }`}>
                {statusLabels[factory.status]}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
