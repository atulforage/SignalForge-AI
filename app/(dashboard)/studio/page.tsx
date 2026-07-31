'use client';

import React, { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import {
  FileSearch,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Zap,
  HelpCircle,
  Copy,
  ChevronDown,
  ChevronUp,
  Loader2,
  FileText,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/Toast';

export default function DocumentStudioPage() {
  const { showToast } = useToast();
  const [selectedDocId, setSelectedDocId] = useState<string>('');
  const [analysisResult, setAnalysisResult] = useState<any>(null);

  // Fetch Documents
  const { data: docsData } = useQuery({
    queryKey: ['documents-list'],
    queryFn: async () => {
      const res = await fetch('/api/documents');
      if (!res.ok) throw new Error('Failed to fetch documents');
      return res.json();
    },
  });

  const documents = docsData?.documents || [];

  // Analyze Mutation
  const analyzeMutation = useMutation({
    mutationFn: async (docId: string) => {
      const res = await fetch(`/api/documents/${docId}/analyze`, { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Analysis failed');
      return data;
    },
    onSuccess: (data) => {
      setAnalysisResult(data.analysis);
      showToast('Document analysis generated successfully!');
    },
    onError: (err: any) => {
      showToast(err.message || 'Analysis generation error', 'error');
    },
  });

  const handleRunAnalysis = () => {
    if (!selectedDocId) {
      showToast('Please select a document to analyze.', 'warning');
      return;
    }
    analyzeMutation.mutate(selectedDocId);
  };

  const copyAnalysisJSON = () => {
    if (!analysisResult) return;
    navigator.clipboard.writeText(JSON.stringify(analysisResult, null, 2));
    showToast('Analysis JSON copied to clipboard!');
  };

  return (
    <div className="space-y-8">
      {/* Top Selector Card */}
      <Card className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border-forge-border">
        <div className="space-y-1">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <FileSearch className="w-5 h-5 text-forge-cyan" /> Select Document for In-Depth AI Analysis
          </h2>
          <p className="text-xs text-slate-400">
            Generate executive summaries, findings, key metrics, contradictions, and questions for leadership.
          </p>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <select
            value={selectedDocId}
            onChange={(e) => setSelectedDocId(e.target.value)}
            className="px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs outline-none w-full md:w-72"
          >
            <option value="">Select a document from vault...</option>
            {documents.map((d: any) => (
              <option key={d.id} value={d.id}>
                {d.title} ({d.filename})
              </option>
            ))}
          </select>

          <Button
            onClick={handleRunAnalysis}
            loading={analyzeMutation.isPending}
            disabled={!selectedDocId}
            icon={<Sparkles className="w-4 h-4" />}
          >
            Analyze Document
          </Button>
        </div>
      </Card>

      {/* Analysis Output Section */}
      {analyzeMutation.isPending ? (
        <Card className="p-16 flex flex-col items-center justify-center space-y-4 text-center">
          <Loader2 className="w-10 h-10 text-forge-cyan animate-spin" />
          <h3 className="text-base font-bold text-white">Synthesizing Document Matrix...</h3>
          <p className="text-xs text-slate-400 font-mono">Running structured LLM extraction across knowledge chunks</p>
        </Card>
      ) : analysisResult ? (
        <div className="space-y-8">
          <div className="flex justify-end">
            <Button size="sm" variant="outline" onClick={copyAnalysisJSON} icon={<Copy className="w-3.5 h-3.5" />}>
              Copy Full Analysis JSON
            </Button>
          </div>

          {/* Executive Summary */}
          <Card className="space-y-3 border-forge-cyan/40">
            <Badge variant="cyan">EXECUTIVE SUMMARY</Badge>
            <p className="text-slate-200 text-sm leading-relaxed font-medium">
              {analysisResult.summary}
            </p>
          </Card>

          {/* Metrics Grid */}
          {analysisResult.metrics && analysisResult.metrics.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              {analysisResult.metrics.map((m: any, idx: number) => (
                <Card key={idx} className="space-y-2">
                  <span className="text-xs font-mono text-slate-400">{m.label}</span>
                  <p className="text-2xl font-extrabold text-white">{m.value}</p>
                  <span className="text-[11px] font-mono text-forge-cyan">{m.change}</span>
                </Card>
              ))}
            </div>
          )}

          {/* Key Findings + Recommended Actions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Card className="space-y-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-400" /> Key Empirical Findings
              </h3>
              <ul className="space-y-3 text-xs text-slate-300">
                {analysisResult.keyFindings?.map((kf: string, idx: number) => (
                  <li key={idx} className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 shrink-0" />
                    <span>{kf}</span>
                  </li>
                ))}
              </ul>
            </Card>

            <Card className="space-y-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Zap className="w-5 h-5 text-forge-cyan" /> Actionable Next Steps
              </h3>
              <ul className="space-y-3 text-xs text-slate-300">
                {analysisResult.recommendedActions?.map((ra: string, idx: number) => (
                  <li key={idx} className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="w-1.5 h-1.5 rounded-full bg-forge-cyan mt-1.5 shrink-0" />
                    <span>{ra}</span>
                  </li>
                ))}
              </ul>
            </Card>
          </div>

          {/* Contradictions & Leadership Questions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Card className="space-y-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-400" /> Data Gaps & Contradictions
              </h3>
              <div className="space-y-2 text-xs text-slate-300">
                {analysisResult.contradictions?.map((c: string, idx: number) => (
                  <p key={idx} className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200">
                    • {c}
                  </p>
                ))}
              </div>
            </Card>

            <Card className="space-y-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-violet-400" /> Questions for Leadership
              </h3>
              <div className="space-y-2 text-xs text-slate-300">
                {analysisResult.questionsForLeadership?.map((q: string, idx: number) => (
                  <p key={idx} className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-slate-200">
                    ❓ {q}
                  </p>
                ))}
              </div>
            </Card>
          </div>
        </div>
      ) : (
        <Card className="p-16 text-center text-slate-500 font-mono space-y-3">
          <FileText className="w-10 h-10 mx-auto text-slate-600" />
          <p>No document selected. Pick a document above to run Document Studio analysis.</p>
        </Card>
      )}
    </div>
  );
}
