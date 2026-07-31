'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  ShieldAlert,
  AlertOctagon,
  Sparkles,
  Filter,
  Search,
  CheckCircle2,
  FileText,
  X,
  Loader2,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/Toast';

export default function RiskRadarPage() {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const [categoryFilter, setCategoryFilter] = useState('all');
  const [severityFilter, setSeverityFilter] = useState('all');
  const [selectedRisk, setSelectedRisk] = useState<any>(null);

  // Fetch Risks
  const { data, isLoading } = useQuery({
    queryKey: ['risks', categoryFilter, severityFilter],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (categoryFilter !== 'all') params.append('category', categoryFilter);
      if (severityFilter !== 'all') params.append('severity', severityFilter);
      const res = await fetch(`/api/risks?${params.toString()}`);
      if (!res.ok) throw new Error('Failed to load risks');
      return res.json();
    },
  });

  // Run AI Risk Scan Mutation
  const scanMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch('/api/risks/analyze', { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Risk scan failed');
      return data;
    },
    onSuccess: (data) => {
      showToast(`Risk Radar detected ${data.count} risk vectors across document vault!`);
      queryClient.invalidateQueries({ queryKey: ['risks'] });
    },
    onError: (err: any) => {
      showToast(err.message || 'Scan error', 'error');
    },
  });

  const risks = data?.risks || [];

  return (
    <div className="space-y-8">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 rounded-2xl bg-gradient-to-r from-rose-950/40 via-slate-900 to-slate-900 border border-rose-500/30">
        <div className="space-y-1">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-rose-400" /> AI Risk Radar Scan
          </h2>
          <p className="text-xs text-slate-300">
            Scans document vault for Financial, Operational, Market, Compliance, Security, and Strategic threats.
          </p>
        </div>

        <Button
          variant="danger"
          size="sm"
          onClick={() => scanMutation.mutate()}
          loading={scanMutation.isPending}
          icon={<Sparkles className="w-3.5 h-3.5" />}
        >
          Run Full Risk Radar Scan
        </Button>
      </div>

      {/* AI Disclaimer */}
      <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-[11px] font-mono text-slate-400">
        ⚠️ <strong>AI-Assisted Analysis Disclaimer:</strong> Identified risks are synthesized from uploaded document context and represent evaluation models, not guaranteed predictions.
      </div>

      {/* Filter Controls */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 text-xs outline-none"
          >
            <option value="all">All Categories (8)</option>
            <option value="Financial">Financial</option>
            <option value="Operational">Operational</option>
            <option value="Market">Market</option>
            <option value="Customer">Customer</option>
            <option value="Product">Product</option>
            <option value="Compliance">Compliance</option>
            <option value="Security">Security</option>
            <option value="Strategic">Strategic</option>
          </select>

          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 text-xs outline-none"
          >
            <option value="all">All Severities</option>
            <option value="Critical">Critical</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>

        <Badge variant="rose">{risks.length} Active Risks Tracked</Badge>
      </div>

      {/* Risk Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          <div className="col-span-full py-16 text-center text-slate-500 font-mono">
            <Loader2 className="w-8 h-8 animate-spin mx-auto text-rose-400 mb-2" /> Scanning risk vectors...
          </div>
        ) : risks.length === 0 ? (
          <Card className="col-span-full p-12 text-center text-slate-500 font-mono space-y-3">
            <ShieldAlert className="w-10 h-10 mx-auto text-slate-600" />
            <p>No risks detected matching current filters. Run a Risk Radar Scan above.</p>
          </Card>
        ) : (
          risks.map((risk: any) => (
            <Card
              key={risk.id}
              onClick={() => setSelectedRisk(risk)}
              className="cursor-pointer space-y-4 hover:border-rose-500/50 transition-all duration-200"
            >
              <div className="flex items-start justify-between gap-3">
                <Badge
                  variant={
                    risk.severity === 'Critical' || risk.severity === 'High' ? 'rose' : 'amber'
                  }
                >
                  {risk.severity} Severity
                </Badge>
                <span className="text-[10px] font-mono text-slate-400">{risk.category}</span>
              </div>

              <div>
                <h3 className="text-base font-bold text-white line-clamp-1">{risk.title}</h3>
                <p className="text-xs text-slate-400 mt-1 line-clamp-2">{risk.description}</p>
              </div>

              <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-xs font-mono text-slate-400">
                <span>Confidence: {Math.round(risk.confidence * 100)}%</span>
                <span className="text-rose-400 font-semibold group-hover:underline">Details →</span>
              </div>
            </Card>
          ))
        )}
      </div>

      {/* Risk Detail Drawer / Modal */}
      {selectedRisk && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <Card className="max-w-2xl w-full p-6 space-y-6 max-h-[85vh] overflow-y-auto border-rose-500/40">
            <div className="flex items-start justify-between border-b border-slate-800 pb-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Badge variant={selectedRisk.severity === 'Critical' ? 'rose' : 'amber'}>
                    {selectedRisk.severity} Severity
                  </Badge>
                  <span className="text-xs font-mono text-slate-400">{selectedRisk.category} Category</span>
                </div>
                <h3 className="text-xl font-bold text-white mt-1">{selectedRisk.title}</h3>
              </div>
              <button onClick={() => setSelectedRisk(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <h4 className="font-semibold text-white mb-1">Risk Overview</h4>
                <p className="p-3 rounded-xl bg-slate-900 text-slate-300 leading-relaxed">
                  {selectedRisk.description}
                </p>
              </div>

              <div>
                <h4 className="font-semibold text-rose-300 mb-1">Empirical Evidence Quote</h4>
                <p className="p-3 rounded-xl bg-rose-950/30 border border-rose-500/20 text-rose-200 font-mono text-[11px]">
                  "{selectedRisk.evidence}"
                </p>
              </div>

              <div>
                <h4 className="font-semibold text-amber-300 mb-1">Potential Business Impact</h4>
                <p className="p-3 rounded-xl bg-amber-950/30 border border-amber-500/20 text-amber-200">
                  {selectedRisk.impact}
                </p>
              </div>

              <div>
                <h4 className="font-semibold text-emerald-300 mb-1">Recommended Mitigation Strategy</h4>
                <p className="p-3 rounded-xl bg-emerald-950/30 border border-emerald-500/20 text-emerald-200">
                  {selectedRisk.mitigation}
                </p>
              </div>
            </div>

            <div className="flex justify-end border-t border-slate-800 pt-4">
              <Button size="sm" variant="secondary" onClick={() => setSelectedRisk(null)}>
                Close Details
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
