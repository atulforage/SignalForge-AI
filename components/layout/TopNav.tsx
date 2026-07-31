'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Search, Sparkles, Database, Plus, Bell } from 'lucide-react';
import { useAuth } from '@/components/providers/AuthProvider';

const titleMap: Record<string, string> = {
  '/dashboard': 'Executive Intelligence Overview',
  '/chat': 'RAG Intelligence Chat',
  '/vault': 'Enterprise Knowledge Vault',
  '/studio': 'Document Analysis Studio',
  '/risk-radar': 'AI Risk Radar',
  '/opportunity-engine': 'Opportunity Engine',
  '/decision-briefs': 'Executive Decision Brief Generator',
  '/analytics': 'Platform Analytics & Metrics',
  '/activity': 'System Activity Audit Log',
  '/settings': 'Platform & API Settings',
};

export default function TopNav() {
  const pathname = usePathname();
  const { user } = useAuth();
  const pageTitle = titleMap[pathname] || 'Decision Intelligence Platform';

  return (
    <header className="h-20 bg-forge-navy/80 backdrop-blur-md border-b border-forge-border px-8 flex items-center justify-between sticky top-0 z-40">
      {/* Title & Path */}
      <div>
        <h1 className="text-xl font-bold text-white tracking-tight">{pageTitle}</h1>
        <p className="text-xs text-slate-400 font-mono flex items-center gap-2 mt-0.5">
          <span className="w-2 h-2 rounded-full bg-forge-cyan animate-pulse" /> Real-Time Evidence Grounding Active
        </p>
      </div>

      {/* Action bar & Quick shortcuts */}
      <div className="flex items-center gap-4">
        {/* Quick upload shortcut */}
        <Link
          href="/vault"
          className="px-4 py-2 rounded-xl bg-forge-cyan/15 hover:bg-forge-cyan/25 border border-forge-cyan/30 text-forge-cyan font-semibold text-xs transition-all duration-200 flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Add Document
        </Link>

        {/* AI Status pill */}
        <div className="hidden sm:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-xs text-slate-300">
          <Sparkles className="w-3.5 h-3.5 text-forge-cyan" />
          <span>Engine: <strong className="text-forge-cyan-glow font-mono">RAG v2.4</strong></span>
        </div>

        {/* User Pill */}
        <div className="flex items-center gap-3 pl-2 border-l border-slate-800">
          <div className="text-right hidden md:block">
            <p className="text-xs font-semibold text-white">{user?.name || 'Executive User'}</p>
            <p className="text-[10px] text-slate-400 font-mono">{user?.role || 'Analyst'}</p>
          </div>
        </div>
      </div>
    </header>
  );
}
