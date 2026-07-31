'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Settings as SettingsIcon,
  Cpu,
  User,
  Shield,
  Lock,
  Sparkles,
  Database,
  Trash2,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/Toast';
import { useAuth } from '@/components/providers/AuthProvider';

export default function SettingsPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const queryClient = useQueryClient();

  const [aiProvider, setAiProvider] = useState('gemini');
  const [modelName, setModelName] = useState('gemini-1.5-flash');
  const [highContrast, setHighContrast] = useState(false);

  // Fetch Settings & AI Status
  const { data: settingsData } = useQuery({
    queryKey: ['settings'],
    queryFn: async () => {
      const res = await fetch('/api/settings');
      if (!res.ok) throw new Error('Failed to fetch settings');
      return res.json();
    },
  });

  const aiStatus = settingsData?.aiStatus || {
    provider: 'gemini',
    model: 'gemini-1.5-flash',
    isKeyConfigured: false,
    fallbackMode: true,
  };

  // Update Settings Mutation
  const updateMutation = useMutation({
    mutationFn: async (updated: any) => {
      const res = await fetch('/api/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated),
      });
      return res.json();
    },
    onSuccess: () => {
      showToast('Settings saved successfully!');
      queryClient.invalidateQueries({ queryKey: ['settings'] });
    },
  });

  const handleSave = () => {
    updateMutation.mutate({
      aiProvider,
      modelName,
      highContrast,
    });
  };

  return (
    <div className="space-y-8 max-w-4xl">
      {/* Top Banner */}
      <Card className="space-y-2 border-forge-border">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-forge-cyan/20 text-forge-cyan flex items-center justify-center">
            <SettingsIcon className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">Platform & AI Provider Settings</h2>
            <p className="text-xs text-slate-400">Configure LLM keys, embedding engine mode, profile details, and data safety.</p>
          </div>
        </div>
      </Card>

      {/* Profile Section */}
      <Card className="space-y-4">
        <h3 className="text-base font-bold text-white flex items-center gap-2">
          <User className="w-4 h-4 text-forge-cyan" /> Profile Information
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="space-y-1">
            <label className="text-slate-400">Full Name</label>
            <input
              type="text"
              readOnly
              value={user?.name || ''}
              className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white font-medium"
            />
          </div>

          <div className="space-y-1">
            <label className="text-slate-400">Work Email</label>
            <input
              type="email"
              readOnly
              value={user?.email || ''}
              className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white font-medium"
            />
          </div>
        </div>
      </Card>

      {/* AI Provider Configuration */}
      <Card className="space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Cpu className="w-4 h-4 text-forge-cyan" /> LLM Engine & API Configuration
          </h3>
          <Badge variant={aiStatus.isKeyConfigured ? 'emerald' : 'cyan'}>
            {aiStatus.isKeyConfigured ? 'Live LLM API Connected' : 'Smart RAG Fallback Active'}
          </Badge>
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-mono text-slate-300">Environment Key Status</span>
            <span className="font-mono font-bold text-forge-cyan">
              {aiStatus.isKeyConfigured ? 'GEMINI / OPENAI KEY VERIFIED' : 'NO API KEY DETECTED IN .ENV'}
            </span>
          </div>
          <p className="text-slate-400 leading-relaxed text-[11px]">
            To activate real live LLM calls, set <code className="text-forge-cyan font-mono">GEMINI_API_KEY</code> or <code className="text-forge-cyan font-mono">OPENAI_API_KEY</code> in your project <code className="font-mono text-white">.env</code> file. The system automatically falls back to local synthesis when keys are absent.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="space-y-1.5">
            <label className="text-slate-300 font-semibold">Active AI Provider</label>
            <select
              value={aiProvider}
              onChange={(e) => setAiProvider(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-white font-mono"
            >
              <option value="gemini">Google Gemini API</option>
              <option value="openai">OpenAI API</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-slate-300 font-semibold">LLM Model Target</label>
            <select
              value={modelName}
              onChange={(e) => setModelName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-white font-mono"
            >
              <option value="gemini-1.5-flash">gemini-1.5-flash (Fast)</option>
              <option value="gemini-1.5-pro">gemini-1.5-pro (Executive)</option>
              <option value="gpt-4o-mini">gpt-4o-mini</option>
              <option value="gpt-4o">gpt-4o</option>
            </select>
          </div>
        </div>

        <div className="flex justify-end">
          <Button onClick={handleSave} loading={updateMutation.isPending} size="sm">
            Save Provider Preference
          </Button>
        </div>
      </Card>
    </div>
  );
}
