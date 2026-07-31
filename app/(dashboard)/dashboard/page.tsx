'use client';

import React from 'react';
import Link from 'next/link';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  FolderLock,
  Cpu,
  MessageSquareText,
  ShieldAlert,
  Zap,
  FileSpreadsheet,
  Plus,
  ArrowUpRight,
  Database,
  Sparkles,
  TrendingUp,
  Activity,
  AlertTriangle,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/Toast';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, AreaChart, Area } from 'recharts';

export default function DashboardPage() {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { data: analytics, isLoading } = useQuery({
    queryKey: ['analytics-dashboard'],
    queryFn: async () => {
      const res = await fetch('/api/analytics/dashboard');
      if (!res.ok) throw new Error('Failed to load dashboard metrics');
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
      showToast(data.message || 'Demo data loaded successfully!');
      queryClient.invalidateQueries({ queryKey: ['analytics-dashboard'] });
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

  const riskData = analytics?.riskDistribution || [
    { severity: 'Critical', count: 1 },
    { severity: 'High', count: 2 },
    { severity: 'Medium', count: 4 },
    { severity: 'Low', count: 3 },
  ];

  const trendData = [
    { day: 'Mon', queries: 12, chunks: 140 },
    { day: 'Tue', queries: 19, chunks: 180 },
    { day: 'Wed', queries: 15, chunks: 210 },
    { day: 'Thu', queries: 28, chunks: 290 },
    { day: 'Fri', queries: 34, chunks: 340 },
    { day: 'Sat', queries: 22, chunks: 380 },
    { day: 'Sun', queries: 41, chunks: 420 },
  ];

  return (
    <div className="space-y-8">
      {/* Top Banner & Demo Data Seeder */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 rounded-2xl bg-gradient-to-r from-forge-cyan/15 via-forge-blue/10 to-forge-violet/15 border border-forge-cyan/30 shadow-xl">
        <div className="space-y-1">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-forge-cyan" /> Grounded Intelligence Engine Active
          </h2>
          <p className="text-xs text-slate-300">
            Real-time vector embeddings and semantic citations are running across your enterprise vault.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => seedMutation.mutate()}
            loading={seedMutation.isPending}
            icon={<Database className="w-3.5 h-3.5" />}
          >
            Load Demo Enterprise Dataset
          </Button>
          <Link href="/chat">
            <Button size="sm" icon={<MessageSquareText className="w-3.5 h-3.5" />}>
              Ask Intelligence AI
            </Button>
          </Link>
        </div>
      </div>

      {/* Primary Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
        <Card className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-slate-400">Total Vault Docs</span>
            <div className="w-8 h-8 rounded-lg bg-forge-cyan/20 text-forge-cyan flex items-center justify-center">
              <FolderLock className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-white tracking-tight">{metrics.totalDocs}</p>
          <span className="text-[11px] text-emerald-400 font-mono flex items-center gap-1">
            <TrendingUp className="w-3 h-3" /> Real DB Storage
          </span>
        </Card>

        <Card className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-slate-400">Indexed Chunks</span>
            <div className="w-8 h-8 rounded-lg bg-forge-blue/20 text-forge-blue flex items-center justify-center">
              <Cpu className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-white tracking-tight">{metrics.totalChunks}</p>
          <span className="text-[11px] text-forge-cyan font-mono">Overlapping Vectors</span>
        </Card>

        <Card className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-slate-400">RAG Queries</span>
            <div className="w-8 h-8 rounded-lg bg-forge-violet/20 text-forge-violet flex items-center justify-center">
              <MessageSquareText className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-white tracking-tight">{metrics.totalQueries}</p>
          <span className="text-[11px] text-violet-300 font-mono">Fact Grounded</span>
        </Card>

        <Card className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-slate-400">Risks Detected</span>
            <div className="w-8 h-8 rounded-lg bg-rose-500/20 text-rose-400 flex items-center justify-center">
              <ShieldAlert className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-white tracking-tight">{metrics.totalRisks}</p>
          <span className="text-[11px] text-rose-400 font-mono">Risk Radar Scan</span>
        </Card>

        <Card className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-slate-400">Opportunities</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <Zap className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-white tracking-tight">{metrics.totalOpportunities}</p>
          <span className="text-[11px] text-emerald-400 font-mono">Growth Vectors</span>
        </Card>
      </div>

      {/* Middle Section: Intelligence Score Meter + Recharts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Intelligence Score Gauge */}
        <Card className="flex flex-col justify-between space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-white">Intelligence Readiness Score</h3>
              <p className="text-xs text-slate-400">Evidence groundness & indexing health</p>
            </div>
            <Badge variant="cyan">{metrics.intelligenceScore >= 75 ? 'Optimal' : 'Building'}</Badge>
          </div>

          <div className="flex flex-col items-center justify-center py-4">
            <div className="relative w-44 h-44 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="40" stroke="rgba(255,255,255,0.08)" strokeWidth="10" fill="transparent" />
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  stroke="url(#scoreGradient)"
                  strokeWidth="10"
                  strokeDasharray="251.2"
                  strokeDashoffset={251.2 - (251.2 * metrics.intelligenceScore) / 100}
                  strokeLinecap="round"
                  fill="transparent"
                  className="transition-all duration-1000 ease-out"
                />
                <defs>
                  <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#06B6D4" />
                    <stop offset="50%" stopColor="#3B82F6" />
                    <stop offset="100%" stopColor="#8B5CF6" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute flex flex-col items-center">
                <span className="text-4xl font-extrabold text-white font-mono">{metrics.intelligenceScore}</span>
                <span className="text-[10px] text-slate-400 font-mono tracking-wider uppercase">OUT OF 100</span>
              </div>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-xs text-slate-300 space-y-1">
            <p className="font-semibold text-forge-cyan flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> AI Recommendation
            </p>
            <p className="text-[11px] text-slate-400">
              {metrics.totalDocs === 0
                ? 'Upload financial or strategic documents to activate Risk Radar and decision briefs.'
                : 'Your document vault possesses sufficient citations to run executive decision briefs.'}
            </p>
          </div>
        </Card>

        {/* Risk Distribution Chart */}
        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-white">Risk Severity Distribution</h3>
              <p className="text-xs text-slate-400">Detected vulnerabilities across 8 categories</p>
            </div>
            <Link href="/risk-radar" className="text-xs text-forge-cyan hover:underline flex items-center gap-1">
              View Radar <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="h-56 w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={riskData}>
                <XAxis dataKey="severity" stroke="#64748B" fontSize={11} />
                <YAxis stroke="#64748B" fontSize={11} />
                <Tooltip
                  contentStyle={{ background: '#0F172A', borderColor: '#38BDF8', borderRadius: '12px', fontSize: '12px' }}
                />
                <Bar dataKey="count" fill="#06B6D4" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Insight Activity Trend */}
        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-white">RAG Velocity Trend</h3>
              <p className="text-xs text-slate-400">Daily chunk indexing & query velocity</p>
            </div>
            <Badge variant="violet">Weekly</Badge>
          </div>

          <div className="h-56 w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData}>
                <XAxis dataKey="day" stroke="#64748B" fontSize={11} />
                <YAxis stroke="#64748B" fontSize={11} />
                <Tooltip
                  contentStyle={{ background: '#0F172A', borderColor: '#8B5CF6', borderRadius: '12px', fontSize: '12px' }}
                />
                <Area type="monotone" dataKey="chunks" stroke="#8B5CF6" fill="rgba(139, 92, 246, 0.2)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Bottom Section: Quick Actions + Recent Documents */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Quick Actions Panel */}
        <Card className="space-y-4">
          <h3 className="text-base font-bold text-white">Quick Actions</h3>
          <div className="grid grid-cols-1 gap-3">
            <Link
              href="/vault"
              className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-forge-cyan/40 flex items-center justify-between transition-all duration-200 group"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-forge-cyan/20 text-forge-cyan flex items-center justify-center">
                  <Plus className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white group-hover:text-forge-cyan transition-colors">Upload Document</p>
                  <p className="text-[11px] text-slate-400">Ingest PDF, DOCX, CSV, XLSX, TXT</p>
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-forge-cyan" />
            </Link>

            <Link
              href="/chat"
              className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-forge-blue/40 flex items-center justify-between transition-all duration-200 group"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-forge-blue/20 text-forge-blue flex items-center justify-center">
                  <MessageSquareText className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white group-hover:text-forge-blue transition-colors">Ask Intelligence AI</p>
                  <p className="text-[11px] text-slate-400">Query grounded knowledge base</p>
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-forge-blue" />
            </Link>

            <Link
              href="/decision-briefs"
              className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-forge-violet/40 flex items-center justify-between transition-all duration-200 group"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-forge-violet/20 text-forge-violet flex items-center justify-center">
                  <FileSpreadsheet className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white group-hover:text-forge-violet transition-colors">Generate Decision Brief</p>
                  <p className="text-[11px] text-slate-400">Executive PDF & DOCX reports</p>
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-forge-violet" />
            </Link>
          </div>
        </Card>

        {/* Recent Vault Documents Table */}
        <Card className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white">Recent Knowledge Vault Ingestions</h3>
            <Link href="/vault" className="text-xs text-forge-cyan hover:underline">
              View All Documents
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 font-mono uppercase tracking-wider">
                  <th className="pb-3">Document Title</th>
                  <th className="pb-3">Type</th>
                  <th className="pb-3">Chunks</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-300">
                {analytics?.recentDocs?.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-500 font-mono">
                      No documents ingested yet. Click "Load Demo Enterprise Dataset" above or upload a document.
                    </td>
                  </tr>
                ) : (
                  analytics?.recentDocs?.map((doc: any) => (
                    <tr key={doc.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="py-3 font-medium text-white truncate max-w-xs">{doc.title}</td>
                      <td className="py-3 font-mono text-[11px] text-slate-400">{doc.filename.split('.').pop()?.toUpperCase()}</td>
                      <td className="py-3 font-mono text-forge-cyan">{doc.chunkCount}</td>
                      <td className="py-3">
                        <Badge
                          variant={
                            doc.status === 'Indexed' ? 'emerald' : doc.status === 'Failed' ? 'rose' : 'cyan'
                          }
                        >
                          {doc.status}
                        </Badge>
                      </td>
                      <td className="py-3 text-right">
                        <Link href={`/studio`} className="text-forge-cyan hover:underline font-semibold text-[11px]">
                          Analyze →
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
}
