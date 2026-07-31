'use client';

import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  LineChart as LineIcon,
  BarChart3,
  PieChart as PieIcon,
  Database,
  TrendingUp,
  FolderLock,
  Cpu,
  ShieldAlert,
  Zap,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/Toast';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, AreaChart, Area, PieChart, Pie, Cell } from 'recharts';

export default function AnalyticsPage() {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { data: analytics, isLoading } = useQuery({
    queryKey: ['analytics-full'],
    queryFn: async () => {
      const res = await fetch('/api/analytics/dashboard');
      if (!res.ok) throw new Error('Failed to fetch analytics');
      return res.json();
    },
  });

  const seedMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch('/api/seed', { method: 'POST' });
      if (!res.ok) throw new Error('Seeding failed');
      return res.json();
    },
    onSuccess: (data) => {
      showToast(data.message || 'Demo dataset populated successfully!');
      queryClient.invalidateQueries({ queryKey: ['analytics-full'] });
    },
  });

  const metrics = analytics?.metrics || {
    totalDocs: 0,
    totalChunks: 0,
    totalQueries: 0,
    totalRisks: 0,
    totalOpportunities: 0,
    intelligenceScore: 82,
  };

  const COLORS = ['#06B6D4', '#3B82F6', '#8B5CF6', '#10B981', '#F43F5E'];

  return (
    <div className="space-y-8">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 rounded-2xl bg-gradient-to-r from-forge-cyan/15 via-forge-blue/10 to-forge-violet/15 border border-forge-cyan/30">
        <div className="space-y-1">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <LineIcon className="w-5 h-5 text-forge-cyan" /> Platform Analytics & Vector Intelligence Telemetry
          </h2>
          <p className="text-xs text-slate-300">
            Real database metrics reflecting document ingestion velocity, query throughput, risk density, and RAG groundness.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => seedMutation.mutate()}
          loading={seedMutation.isPending}
          icon={<Database className="w-3.5 h-3.5" />}
        >
          Load Demo Analytics Data
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <Card className="space-y-2">
          <span className="text-xs font-mono text-slate-400">Total Ingested Files</span>
          <p className="text-3xl font-extrabold text-white">{metrics.totalDocs}</p>
          <span className="text-[11px] text-emerald-400 font-mono flex items-center gap-1">
            <TrendingUp className="w-3 h-3" /> Real Storage
          </span>
        </Card>

        <Card className="space-y-2">
          <span className="text-xs font-mono text-slate-400">Knowledge Chunks</span>
          <p className="text-3xl font-extrabold text-white">{metrics.totalChunks}</p>
          <span className="text-[11px] text-forge-cyan font-mono">Overlapping Vectors</span>
        </Card>

        <Card className="space-y-2">
          <span className="text-xs font-mono text-slate-400">RAG Queries</span>
          <p className="text-3xl font-extrabold text-white">{metrics.totalQueries}</p>
          <span className="text-[11px] text-violet-300 font-mono">Fact Grounded</span>
        </Card>

        <Card className="space-y-2">
          <span className="text-xs font-mono text-slate-400">Identified Opportunities</span>
          <p className="text-3xl font-extrabold text-white">{metrics.totalOpportunities}</p>
          <span className="text-[11px] text-emerald-400 font-mono">Strategic Impact</span>
        </Card>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Risk Distribution */}
        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white">Risk Severity Distribution</h3>
            <Badge variant="rose">Radar Output</Badge>
          </div>
          <div className="h-64 w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics?.riskDistribution || []}>
                <XAxis dataKey="severity" stroke="#64748B" fontSize={11} />
                <YAxis stroke="#64748B" fontSize={11} />
                <Tooltip contentStyle={{ background: '#0F172A', borderColor: '#F43F5E', borderRadius: '12px', fontSize: '12px' }} />
                <Bar dataKey="count" fill="#F43F5E" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Opportunity Impact Distribution */}
        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white">Opportunity Impact Breakdown</h3>
            <Badge variant="emerald">Growth Engine</Badge>
          </div>
          <div className="h-64 w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics?.opportunityDistribution || []}>
                <XAxis dataKey="impact" stroke="#64748B" fontSize={11} />
                <YAxis stroke="#64748B" fontSize={11} />
                <Tooltip contentStyle={{ background: '#0F172A', borderColor: '#10B981', borderRadius: '12px', fontSize: '12px' }} />
                <Bar dataKey="count" fill="#10B981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  );
}
