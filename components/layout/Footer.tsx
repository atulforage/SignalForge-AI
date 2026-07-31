'use client';

import Link from 'next/link';
import { Cpu, ShieldCheck, Database, Zap } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-forge-dark border-t border-forge-border pt-16 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-10 mb-12">
          {/* Brand Col */}
          <div className="md:col-span-2 space-y-4">
            <Link href="/" className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-forge-cyan/20 border border-forge-cyan/40 flex items-center justify-center">
                <Cpu className="w-5 h-5 text-forge-cyan" />
              </div>
              <span className="text-lg font-bold text-white tracking-tight">SignalForge AI</span>
            </Link>
            <p className="text-slate-400 text-sm leading-relaxed max-w-sm">
              Enterprise Decision Intelligence Platform. Turn scattered PDFs, DOCX, CSVs, and reports into evidence-backed decision briefs, risk radars, and grounded RAG insights.
            </p>
            <div className="flex items-center gap-3 pt-2 text-xs font-mono text-slate-400">
              <span className="flex items-center gap-1.5 text-forge-emerald bg-forge-emerald/10 px-2.5 py-1 rounded border border-forge-emerald/20">
                <span className="w-2 h-2 rounded-full bg-forge-emerald animate-ping" /> RAG Pipeline Active
              </span>
              <span className="flex items-center gap-1 text-slate-400">
                <ShieldCheck className="w-3.5 h-3.5 text-forge-cyan" /> ISO 27001 Ready
              </span>
            </div>
          </div>

          {/* Links 1 */}
          <div>
            <h4 className="text-sm font-semibold text-white tracking-wider uppercase mb-4">Platform</h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li><Link href="/dashboard" className="hover:text-forge-cyan transition-colors">Overview</Link></li>
              <li><Link href="/chat" className="hover:text-forge-cyan transition-colors">Intelligence Chat</Link></li>
              <li><Link href="/vault" className="hover:text-forge-cyan transition-colors">Knowledge Vault</Link></li>
              <li><Link href="/studio" className="hover:text-forge-cyan transition-colors">Document Studio</Link></li>
            </ul>
          </div>

          {/* Links 2 */}
          <div>
            <h4 className="text-sm font-semibold text-white tracking-wider uppercase mb-4">Intelligence</h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li><Link href="/risk-radar" className="hover:text-forge-cyan transition-colors">Risk Radar</Link></li>
              <li><Link href="/opportunity-engine" className="hover:text-forge-cyan transition-colors">Opportunity Engine</Link></li>
              <li><Link href="/decision-briefs" className="hover:text-forge-cyan transition-colors">Decision Briefs</Link></li>
              <li><Link href="/analytics" className="hover:text-forge-cyan transition-colors">Analytics & Audit</Link></li>
            </ul>
          </div>

          {/* Links 3 */}
          <div>
            <h4 className="text-sm font-semibold text-white tracking-wider uppercase mb-4">Enterprise</h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li><a href="#security" className="hover:text-forge-cyan transition-colors">Security & Privacy</a></li>
              <li><a href="#rag-workflow" className="hover:text-forge-cyan transition-colors">RAG Architecture</a></li>
              <li><Link href="/settings" className="hover:text-forge-cyan transition-colors">API Settings</Link></li>
              <li><a href="#faq" className="hover:text-forge-cyan transition-colors">FAQ & Docs</a></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-800/80 pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© 2026 SignalForge AI Inc. All rights reserved. Enterprise Decision Intelligence Platform.</p>
          <div className="flex items-center gap-6">
            <span className="hover:text-slate-400 cursor-pointer">Privacy Policy</span>
            <span className="hover:text-slate-400 cursor-pointer">Terms of Service</span>
            <span className="hover:text-slate-400 cursor-pointer">Security Statement</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
