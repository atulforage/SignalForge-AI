'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { History, Search, Filter, Loader2, Database } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

export default function ActivityPage() {
  const [actionFilter, setActionFilter] = useState('all');

  const { data, isLoading } = useQuery({
    queryKey: ['activity-logs', actionFilter],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (actionFilter !== 'all') params.append('action', actionFilter);
      const res = await fetch(`/api/analytics/activity?${params.toString()}`);
      if (!res.ok) throw new Error('Failed to load activity logs');
      return res.json();
    },
  });

  const activities = data?.activities || [];

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 rounded-2xl bg-slate-900 border border-slate-800">
        <div className="space-y-1">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <History className="w-5 h-5 text-forge-cyan" /> Enterprise Audit Trail & Activity Log
          </h2>
          <p className="text-xs text-slate-300">
            Immutable log tracking document ingestion, RAG chat queries, risk scans, and brief generations.
          </p>
        </div>

        <select
          value={actionFilter}
          onChange={(e) => setActionFilter(e.target.value)}
          className="px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-300 text-xs outline-none"
        >
          <option value="all">All System Actions</option>
          <option value="Upload">Upload</option>
          <option value="Index">Index</option>
          <option value="ChatQuery">Chat Query</option>
          <option value="RiskDetected">Risk Radar</option>
          <option value="OpportunityIdentified">Opportunity Engine</option>
          <option value="BriefGenerated">Brief Generated</option>
          <option value="FileDeleted">File Deleted</option>
        </select>
      </div>

      {/* Logs Table */}
      <Card className="p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900/80 border-b border-slate-800 text-slate-400 font-mono uppercase tracking-wider">
              <tr>
                <th className="p-4">Action</th>
                <th className="p-4">Log Details</th>
                <th className="p-4">Target Entity</th>
                <th className="p-4 text-right">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-300">
              {isLoading ? (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-slate-500 font-mono">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto text-forge-cyan mb-2" /> Loading audit trail...
                  </td>
                </tr>
              ) : activities.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-12 text-center text-slate-500 font-mono space-y-2">
                    <Database className="w-8 h-8 text-slate-600 mx-auto" />
                    <p>No activity logs recorded yet matching filter.</p>
                  </td>
                </tr>
              ) : (
                activities.map((act: any) => (
                  <tr key={act.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="p-4">
                      <Badge
                        variant={
                          act.action === 'Upload' || act.action === 'Index'
                            ? 'cyan'
                            : act.action === 'RiskDetected'
                            ? 'rose'
                            : act.action === 'OpportunityIdentified'
                            ? 'emerald'
                            : 'violet'
                        }
                      >
                        {act.action}
                      </Badge>
                    </td>
                    <td className="p-4 font-medium text-white max-w-md">{act.details}</td>
                    <td className="p-4 font-mono text-[11px] text-slate-400">{act.targetType || 'System'}</td>
                    <td className="p-4 text-right font-mono text-slate-400">
                      {new Date(act.createdAt).toLocaleString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
