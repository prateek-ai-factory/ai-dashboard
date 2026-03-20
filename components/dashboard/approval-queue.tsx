'use client';

import { useState } from 'react';
import { Idea } from '@/types';

interface ApprovalQueueProps {
  ideas: Idea[];
  isLoading?: boolean;
  onDecision?: (ideaId: string, decision: 'approved' | 'rejected' | 'needs_info', rationale: string) => Promise<void>;
}

const recommendationColors = {
  approve: 'text-emerald-400',
  review: 'text-amber-400',
  reject: 'text-red-400',
};

const recommendationBadges = {
  approve: 'bg-emerald-500/20 text-emerald-400',
  review: 'bg-amber-500/20 text-amber-400',
  reject: 'bg-red-500/20 text-red-400',
};

export function ApprovalQueue({ ideas, isLoading, onDecision }: ApprovalQueueProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [processing, setProcessing] = useState<string | null>(null);
  const [rationale, setRationale] = useState('');

  const handleDecision = async (ideaId: string, decision: 'approved' | 'rejected' | 'needs_info') => {
    if (!onDecision) return;
    
    setProcessing(ideaId);
    try {
      await onDecision(ideaId, decision, rationale);
      setExpandedId(null);
      setRationale('');
    } finally {
      setProcessing(null);
    }
  };

  if (isLoading) {
    return (
      <div className="rounded-xl border border-white/10 bg-white/5 p-4">
        <h3 className="text-sm font-semibold text-white/80">Pending CEO Approval</h3>
        <div className="mt-3 space-y-2">
          {[1, 2].map((i) => (
            <div key={i} className="h-20 animate-pulse rounded-lg bg-white/10" />
          ))}
        </div>
      </div>
    );
  }

  if (ideas.length === 0) {
    return (
      <div className="rounded-xl border border-white/10 bg-white/5 p-4">
        <h3 className="text-sm font-semibold text-white/80">Pending CEO Approval</h3>
        <div className="mt-6 flex flex-col items-center justify-center py-4 text-center">
          <div className="text-3xl">✅</div>
          <p className="mt-2 text-sm text-white/60">All caught up!</p>
          <p className="text-xs text-white/40">No ideas pending review</p>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-amber-400">
          🔔 Pending CEO Approval
        </h3>
        <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-xs font-bold text-amber-400">
          {ideas.length}
        </span>
      </div>
      
      <div className="mt-3 space-y-2">
        {ideas.map((idea) => (
          <div
            key={idea.id}
            className="rounded-lg bg-white/5 transition-all"
          >
            {/* Summary row */}
            <button
              onClick={() => setExpandedId(expandedId === idea.id ? null : idea.id)}
              className="flex w-full items-start gap-3 p-3 text-left"
            >
              <div className="flex-1 min-w-0">
                <p className="font-medium text-white/90 line-clamp-1">
                  {idea.title}
                </p>
                <div className="mt-1 flex items-center gap-2 text-xs">
                  <span className="text-white/40">
                    {idea.factory?.name?.replace(' Factory', '') || 'Unknown'}
                  </span>
                  {idea.final_score !== null && (
                    <>
                      <span className="text-white/20">•</span>
                      <span className="text-white/60">
                        Score: {idea.final_score.toFixed(1)}/10
                      </span>
                    </>
                  )}
                  {idea.recommendation && (
                    <span className={`rounded px-1.5 py-0.5 text-[10px] font-medium uppercase ${recommendationBadges[idea.recommendation]}`}>
                      {idea.recommendation}
                    </span>
                  )}
                </div>
              </div>
              <span className="text-white/40">
                {expandedId === idea.id ? '▼' : '▶'}
              </span>
            </button>

            {/* Expanded details */}
            {expandedId === idea.id && (
              <div className="border-t border-white/10 p-3">
                {idea.description && (
                  <p className="text-sm text-white/70 mb-3">
                    {idea.description}
                  </p>
                )}

                {/* Analysis scores */}
                {idea.scores && Object.keys(idea.scores).length > 0 && (
                  <div className="mb-3 grid grid-cols-2 gap-2 text-xs">
                    {Object.entries(idea.scores).map(([key, value]) => (
                      <div key={key} className="flex justify-between">
                        <span className="text-white/40 capitalize">
                          {key.replace(/_/g, ' ')}:
                        </span>
                        <span className="text-white/70">{value}/10</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Rationale input */}
                <textarea
                  value={rationale}
                  onChange={(e) => setRationale(e.target.value)}
                  placeholder="Decision rationale (optional)..."
                  className="w-full rounded-lg bg-white/10 p-2 text-sm text-white placeholder-white/30 focus:outline-none focus:ring-1 focus:ring-white/20"
                  rows={2}
                />

                {/* Decision buttons */}
                <div className="mt-3 flex gap-2">
                  <button
                    onClick={() => handleDecision(idea.id, 'approved')}
                    disabled={processing === idea.id}
                    className="flex-1 rounded-lg bg-emerald-500 px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-600 disabled:opacity-50"
                  >
                    {processing === idea.id ? '...' : '✓ Approve'}
                  </button>
                  <button
                    onClick={() => handleDecision(idea.id, 'rejected')}
                    disabled={processing === idea.id}
                    className="flex-1 rounded-lg bg-red-500 px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-red-600 disabled:opacity-50"
                  >
                    {processing === idea.id ? '...' : '✗ Reject'}
                  </button>
                  <button
                    onClick={() => handleDecision(idea.id, 'needs_info')}
                    disabled={processing === idea.id}
                    className="rounded-lg bg-white/10 px-3 py-2 text-sm font-medium text-white/70 transition-colors hover:bg-white/20 disabled:opacity-50"
                  >
                    ?
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
