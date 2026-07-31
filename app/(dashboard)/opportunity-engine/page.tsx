'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Zap,
  Sparkles,
  TrendingUp,
  Target,
  ArrowRight,
  Loader2,
  CheckCircle2,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/Toast';

export default function OpportunityEnginePage() {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const [categoryFilter, setCategoryFilter] = useState('all');
  const [impactFilter, setImpactFilter] = useState('all');

  // Fetch Opportunities
  const { data, isLoading } = useQuery({
    queryKey: ['opportunities', categoryFilter, impactFilter],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (categoryFilter !== 'all') params.append('category', categoryFilter);
      if (impactFilter !== 'all') params.append('impact', impactFilter);
      const res = await fetch(`/api/opportunities?${params.toString()}`);
      if (!res.ok) throw new Error('Failed to load opportunities');
      return res.json();
    },
  });

  // Run AI Opportunity Analysis
  const analyzeMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch('/api/opportunities/analyze', { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Opportunity analysis failed');
      return data;
    },
    onSuccess: (data) => {
      showToast(`Identified ${data.count} strategic opportunity vectors!`);
      queryClient.invalidateQueries({ queryKey: ['opportunities'] });
    },
    onError: (err: any) => {
      showToast(err.message || 'Opportunity scan error', 'error');
    },
  });

  const opportunities = data?.opportunities || [];

  return (
    <div className="space-y-8">
      {/* Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 rounded-2xl bg-gradient-to-r from-emerald-950/40 via-slate-900 to-slate-900 border border-emerald-500/30">
        <div className="space-y-1">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Zap className="w-5 h-5 text-emerald-400" /> Strategic Opportunity Engine
          </h2>
          <p className="text-xs text-slate-300">
            Synthesizes revenue expansion vectors, cost efficiencies, and innovation channels from document evidence.
          </p>
        </div>

        <Button
          size="sm"
          onClick={() => analyzeMutation.mutate()}
          loading={analyzeMutation.isPending}
          icon={<Sparkles className="w-3.5 h-3.5" />}
        >
          Discover Opportunities
        </Button>
      </div>

      {/* Filter Controls */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 text-xs outline-none"
          >
            <option value="all">All Categories</option>
            <option value="Revenue">Revenue Growth</option>
            <option value="Efficiency">Operational Efficiency</option>
            <option value="Market Expansion">Market Expansion</option>
            <option value="Product Innovation">Product Innovation</option>
            <option value="Customer Acquisition">Customer Acquisition</option>
          </select>

          <select
            value={impactFilter}
            onChange={(e) => setImpactFilter(e.target.value)}
            className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 text-xs outline-none"
          >
            <option value="all">All Impact Levels</option>
            <option value="High">High Impact</option>
            <option value="Medium">Medium Impact</option>
            <option value="Low">Low Impact</option>
          </select>
        </div>

        <Badge variant="emerald">{opportunities.length} Growth Vectors Found</Badge>
      </div>

      {/* Opportunity Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {isLoading ? (
          <div className="col-span-full py-16 text-center text-slate-500 font-mono">
            <Loader2 className="w-8 h-8 animate-spin mx-auto text-emerald-400 mb-2" /> Synthesizing growth vectors...
          </div>
        ) : opportunities.length === 0 ? (
          <Card className="col-span-full p-12 text-center text-slate-500 font-mono space-y-3">
            <Zap className="w-10 h-10 mx-auto text-slate-600" />
            <p>No opportunity vectors found matching filters. Click "Discover Opportunities" above.</p>
          </Card>
        ) : (
          opportunities.map((opp: any) => (
            <Card key={opp.id} className="space-y-4 border-emerald-500/20 hover:border-emerald-500/50">
              <div className="flex items-center justify-between">
                <Badge variant={opp.impact === 'High' ? 'emerald' : 'cyan'}>{opp.impact} Strategic Impact</Badge>
                <span className="text-[10px] font-mono text-slate-400">{opp.category}</span>
              </div>

              <div>
                <h3 className="text-lg font-bold text-white">{opp.title}</h3>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">{opp.whyItMatters}</p>
              </div>

              <div className="space-y-2 text-xs">
                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
                  <span className="text-[10px] font-mono text-slate-400 uppercase">Supporting Empirical Evidence</span>
                  <p className="text-slate-300 italic">"{opp.evidence}"</p>
                </div>

                <div className="p-3 rounded-xl bg-emerald-950/30 border border-emerald-500/20 space-y-1">
                  <span className="text-[10px] font-mono text-emerald-400 uppercase font-bold flex items-center gap-1">
                    <Target className="w-3 h-3" /> Recommended Next Action
                  </span>
                  <p className="text-emerald-200 font-medium">{opp.suggestedAction}</p>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-between text-xs font-mono text-slate-400">
                <span>Confidence Score: {Math.round(opp.confidence * 100)}%</span>
                <span className="text-emerald-400 font-bold">Grounded</span>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
