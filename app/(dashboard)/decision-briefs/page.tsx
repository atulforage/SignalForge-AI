'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  FileSpreadsheet,
  Sparkles,
  Download,
  FileText,
  CheckCircle2,
  Trash2,
  Edit2,
  Plus,
  Loader2,
  Printer,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/Toast';

export default function DecisionBriefsPage() {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const [objective, setObjective] = useState('');
  const [title, setTitle] = useState('');
  const [selectedBrief, setSelectedBrief] = useState<any>(null);

  // Fetch Briefs
  const { data: briefsData, isLoading } = useQuery({
    queryKey: ['briefs'],
    queryFn: async () => {
      const res = await fetch('/api/briefs');
      if (!res.ok) throw new Error('Failed to fetch decision briefs');
      return res.json();
    },
  });

  const briefs = briefsData?.briefs || [];

  // Generate Brief Mutation
  const generateMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch('/api/briefs/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title || 'Executive Decision Brief',
          objective,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Generation failed');
      return data;
    },
    onSuccess: (data) => {
      showToast('Executive Decision Brief generated!');
      setSelectedBrief(data.brief);
      setObjective('');
      setTitle('');
      queryClient.invalidateQueries({ queryKey: ['briefs'] });
    },
    onError: (err: any) => {
      showToast(err.message || 'Generation failed', 'error');
    },
  });

  // Delete Brief Mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/briefs/${id}`, { method: 'DELETE' });
      return res.json();
    },
    onSuccess: () => {
      showToast('Brief deleted.');
      setSelectedBrief(null);
      queryClient.invalidateQueries({ queryKey: ['briefs'] });
    },
  });

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!objective.trim()) {
      showToast('Please state your decision objective.', 'warning');
      return;
    }
    generateMutation.mutate();
  };

  return (
    <div className="space-y-8">
      {/* Top Generator Form */}
      <Card className="space-y-6 border-forge-cyan/30">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-forge-cyan/20 text-forge-cyan flex items-center justify-center">
              <FileSpreadsheet className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Generate Executive Decision Brief</h2>
              <p className="text-xs text-slate-400">Synthesizes evidence into actionable C-suite strategy documents</p>
            </div>
          </div>
          <Badge variant="cyan">PDF & DOCX Export Ready</Badge>
        </div>

        <form onSubmit={handleGenerate} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-1 space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">Brief Title (Optional)</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Q3 Enterprise AI Strategy Brief"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 focus:border-forge-cyan text-white text-xs outline-none"
              />
            </div>
            <div className="md:col-span-2 space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">Target Decision Objective</label>
              <input
                type="text"
                required
                value={objective}
                onChange={(e) => setObjective(e.target.value)}
                placeholder="e.g. Evaluate capital allocation strategy for scaling decision intelligence platform in EMEA..."
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 focus:border-forge-cyan text-white text-xs outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <Button type="submit" loading={generateMutation.isPending} icon={<Sparkles className="w-4 h-4" />}>
              Synthesize Executive Decision Brief
            </Button>
          </div>
        </form>
      </Card>

      {/* Main Grid: Briefs List + Brief Viewer */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Briefs History List */}
        <Card className="space-y-4">
          <h3 className="text-base font-bold text-white">Saved Decision Briefs</h3>
          <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
            {isLoading ? (
              <div className="py-8 text-center text-slate-500 font-mono">
                <Loader2 className="w-5 h-5 animate-spin mx-auto text-forge-cyan mb-2" /> Loading briefs...
              </div>
            ) : briefs.length === 0 ? (
              <p className="text-xs text-slate-500 font-mono py-4 text-center">No decision briefs saved yet.</p>
            ) : (
              briefs.map((b: any) => (
                <div
                  key={b.id}
                  onClick={() => setSelectedBrief(b)}
                  className={`p-3.5 rounded-xl border text-left cursor-pointer transition-all duration-200 ${
                    selectedBrief?.id === b.id
                      ? 'bg-forge-cyan/15 border-forge-cyan/40 text-white'
                      : 'bg-slate-900/80 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold truncate max-w-[180px]">{b.title}</span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteMutation.mutate(b.id);
                      }}
                      className="text-slate-500 hover:text-rose-400 p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-400 line-clamp-1 mt-1 font-mono">{b.objective}</p>
                  <span className="text-[10px] text-slate-500 font-mono mt-2 block">
                    {new Date(b.createdAt).toLocaleDateString()}
                  </span>
                </div>
              ))
            )}
          </div>
        </Card>

        {/* Selected Brief View Panel */}
        <Card className="lg:col-span-2 space-y-6">
          {selectedBrief ? (
            <div className="space-y-6">
              {/* Header & Export Actions */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
                <div>
                  <Badge variant="cyan">Grounded Executive Brief</Badge>
                  <h3 className="text-xl font-bold text-white mt-1">{selectedBrief.title}</h3>
                </div>
                <div className="flex items-center gap-2">
                  <a
                    href={`/api/briefs/${selectedBrief.id}/export/pdf`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <Button size="sm" variant="outline" icon={<Printer className="w-3.5 h-3.5" />}>
                      PDF / Print
                    </Button>
                  </a>
                  <a href={`/api/briefs/${selectedBrief.id}/export/docx`}>
                    <Button size="sm" variant="secondary" icon={<Download className="w-3.5 h-3.5" />}>
                      DOCX Download
                    </Button>
                  </a>
                </div>
              </div>

              {/* Document Body */}
              <div className="space-y-5 text-xs text-slate-300 leading-relaxed">
                <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
                  <span className="font-mono text-forge-cyan font-bold uppercase text-[10px]">Decision Objective</span>
                  <p className="text-white font-medium">{selectedBrief.objective}</p>
                </div>

                <div>
                  <h4 className="font-bold text-white text-sm mb-1">Executive Summary</h4>
                  <p className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">{selectedBrief.summary}</p>
                </div>

                <div>
                  <h4 className="font-bold text-white text-sm mb-1">Current Situation Analysis</h4>
                  <p className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">{selectedBrief.situation}</p>
                </div>

                <div>
                  <h4 className="font-bold text-white text-sm mb-1">Empirical Evidence Synthesis</h4>
                  <p className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">{selectedBrief.evidence}</p>
                </div>

                <div>
                  <h4 className="font-bold text-emerald-400 text-sm mb-1">Recommended Strategic Action</h4>
                  <p className="p-4 rounded-xl bg-emerald-950/30 border border-emerald-500/30 text-emerald-200 font-medium">
                    {selectedBrief.recommendedAction}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4 font-mono text-[11px] text-slate-400 pt-2 border-t border-slate-800">
                  <div>
                    <span className="text-slate-300 font-bold">Assumptions:</span>
                    <p className="mt-1">{selectedBrief.assumptions}</p>
                  </div>
                  <div>
                    <span className="text-slate-300 font-bold">Limitations:</span>
                    <p className="mt-1">{selectedBrief.limitations}</p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="py-24 text-center text-slate-500 font-mono space-y-3">
              <FileSpreadsheet className="w-10 h-10 mx-auto text-slate-600" />
              <p>Select a decision brief from the list on the left or generate a new one above.</p>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
