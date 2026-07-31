'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import {
  Cpu,
  ArrowRight,
  Shield,
  Zap,
  FileSearch,
  Database,
  CheckCircle2,
  Lock,
  ChevronDown,
  Sparkles,
  BarChart3,
  FileSpreadsheet,
  LineChart,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

export default function LandingPage() {
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  const faqs = [
    {
      q: 'How does SignalForge AI ensure RAG answers are grounded and accurate?',
      a: 'SignalForge extracts text from your uploaded documents (PDF, DOCX, CSV, XLSX, TXT), splits them into overlapping semantic chunks, generates vector embeddings, and performs cosine similarity retrieval. The LLM is strictly instructed to answer ONLY using retrieved citations and flags insufficient evidence.',
    },
    {
      q: 'What file types and size limits are supported?',
      a: 'We support PDF, Microsoft Word (.docx), Plain Text (.txt), CSV spreadsheets, and Excel workbooks (.xlsx) up to 20MB per file.',
    },
    {
      q: 'Is our sensitive company data stored securely?',
      a: 'Yes. All documents, vector embeddings, and chats are isolated per user tenant with database cascading privacy rules and JWT session controls.',
    },
    {
      q: 'Which LLM providers are supported?',
      a: 'SignalForge AI natively integrates Google Gemini API and OpenAI API through environment variables, alongside a smart local fallback engine when API keys are not supplied.',
    },
  ];

  return (
    <div className="min-h-screen bg-forge-dark bg-forge-grid text-slate-100 flex flex-col">
      <Navbar />

      {/* Hero Section */}
      <section className="relative pt-24 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto text-center flex flex-col items-center">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-forge-cyan/10 border border-forge-cyan/30 text-forge-cyan-glow text-xs font-mono mb-8 animate-pulse">
          <Sparkles className="w-3.5 h-3.5" /> SignalForge AI v2.4 Release • Enterprise RAG Platform
        </div>

        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white max-w-5xl leading-[1.1]">
          Turn scattered business data into <span className="bg-gradient-to-r from-forge-cyan via-forge-blue to-forge-violet bg-clip-text text-transparent">evidence-backed decisions.</span>
        </h1>

        <p className="mt-6 text-lg sm:text-xl text-slate-300 max-w-3xl leading-relaxed">
          Upload PDFs, spreadsheets, and strategy reports. Retrieve grounded answers with verifiable source citations, detect critical operational risks, and generate C-suite decision briefs in seconds.
        </p>

        <div className="mt-10 flex flex-col sm:flex-row items-center gap-4">
          <Link
            href="/register"
            className="w-full sm:w-auto px-8 py-4 rounded-xl bg-gradient-to-r from-forge-cyan via-forge-blue to-forge-violet text-white font-bold text-base shadow-xl shadow-forge-cyan/25 hover:shadow-forge-cyan/50 hover:scale-105 transition-all duration-300 flex items-center justify-center gap-3"
          >
            Start Building Intelligence <ArrowRight className="w-5 h-5" />
          </Link>
          <Link
            href="/dashboard"
            className="w-full sm:w-auto px-8 py-4 rounded-xl bg-slate-900/90 text-slate-200 hover:text-white border border-slate-700 hover:border-forge-cyan/50 font-semibold text-base transition-all duration-300 flex items-center justify-center gap-2"
          >
            View Demo Platform
          </Link>
        </div>

        {/* Animated RAG Intelligence Visualization */}
        <div className="mt-16 w-full max-w-5xl rounded-3xl bg-forge-navy/90 border border-forge-border p-6 sm:p-8 shadow-2xl shadow-forge-cyan/10 relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-r from-forge-cyan/5 via-transparent to-forge-violet/5 pointer-events-none" />
          <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-6">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-rose-500/80" />
              <span className="w-3 h-3 rounded-full bg-amber-500/80" />
              <span className="w-3 h-3 rounded-full bg-emerald-500/80" />
              <span className="ml-2 text-xs font-mono text-slate-400">RAG-Pipeline-Live-Monitor.ts</span>
            </div>
            <Badge variant="cyan">99.4% Citation Grounding</Badge>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-left font-mono text-xs">
            <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2">
              <div className="text-forge-cyan font-bold flex items-center gap-1.5">
                <Database className="w-4 h-4" /> 1. Ingestion
              </div>
              <p className="text-slate-400 text-[11px]">PDF / DOCX / CSV / XLSX text parsed & cleaned.</p>
            </div>
            <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2">
              <div className="text-forge-blue font-bold flex items-center gap-1.5">
                <Cpu className="w-4 h-4" /> 2. Vector Index
              </div>
              <p className="text-slate-400 text-[11px]">Overlapping sliding chunks & embeddings.</p>
            </div>
            <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2">
              <div className="text-forge-violet font-bold flex items-center gap-1.5">
                <FileSearch className="w-4 h-4" /> 3. Retrieval
              </div>
              <p className="text-slate-400 text-[11px]">Cosine similarity top-K document matching.</p>
            </div>
            <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2">
              <div className="text-emerald-400 font-bold flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" /> 4. Decision Brief
              </div>
              <p className="text-slate-400 text-[11px]">Fact-grounded synthesis with citations.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Grid */}
      <section id="features" className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center mb-16 space-y-3">
          <Badge variant="cyan">ENTERPRISE CAPABILITIES</Badge>
          <h2 className="text-3xl sm:text-5xl font-bold text-white tracking-tight">
            Engineered for High-Stakes Business Decisions
          </h2>
          <p className="text-slate-400 max-w-2xl mx-auto">
            From raw data extraction to C-suite briefings, SignalForge delivers end-to-end intelligence without hallucinations.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <Card className="space-y-4">
            <div className="w-12 h-12 rounded-xl bg-forge-cyan/20 border border-forge-cyan/40 flex items-center justify-center text-forge-cyan">
              <FileSearch className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-white">Grounded RAG Intelligence</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Ask complex strategic questions over your documents. Every response includes clickable source citations pointing directly to exact document snippets.
            </p>
          </Card>

          <Card className="space-y-4">
            <div className="w-12 h-12 rounded-xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center text-rose-400">
              <Shield className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-white">AI Risk Radar</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Automatically scan financial statements and operational reports for hidden compliance liabilities, supply chain gaps, and strategic market risks.
            </p>
          </Card>

          <Card className="space-y-4">
            <div className="w-12 h-12 rounded-xl bg-forge-violet/20 border border-forge-violet/40 flex items-center justify-center text-violet-400">
              <Zap className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-white">Opportunity Engine</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Uncover untapped growth vectors, operational cost efficiencies, and strategic market expansion channels backed by empirical evidence.
            </p>
          </Card>

          <Card className="space-y-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
              <FileSpreadsheet className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-white">Executive Decision Briefs</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Synthesize multi-document analysis into structured C-level executive briefs complete with situation analysis, strategic options, and PDF/DOCX exports.
            </p>
          </Card>

          <Card className="space-y-4">
            <div className="w-12 h-12 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
              <Database className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-white">Multi-Format Knowledge Vault</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Ingest PDFs, Word files, Excel spreadsheets, and plain text notes with live extraction, chunking, and embedding progress tracking.
            </p>
          </Card>

          <Card className="space-y-4">
            <div className="w-12 h-12 rounded-xl bg-forge-blue/20 border border-forge-blue/40 flex items-center justify-center text-forge-blue">
              <LineChart className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-white">Full System Audit Trail</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Maintain complete compliance visibility with granular activity logging for all document uploads, indexing events, and AI decision queries.
            </p>
          </Card>
        </div>
      </section>

      {/* Security Section */}
      <section id="security" className="py-20 bg-slate-950/60 border-y border-forge-border px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <Badge variant="cyan">SECURITY & COMPLIANCE</Badge>
            <h2 className="text-3xl sm:text-4xl font-bold text-white">
              Enterprise Data Protection & Zero Training Guarantees
            </h2>
            <p className="text-slate-300 leading-relaxed">
              Your proprietary business documents remain strictly private. Data is isolated per tenant with password hashing, JWT sessions, and zero third-party AI model training.
            </p>

            <ul className="space-y-3 font-medium text-slate-300 text-sm">
              <li className="flex items-center gap-3"><Lock className="w-5 h-5 text-forge-cyan" /> AES-256 Vector Encryption & JWT Auth</li>
              <li className="flex items-center gap-3"><Lock className="w-5 h-5 text-forge-cyan" /> Strict User-Isolated Tenant Scope</li>
              <li className="flex items-center gap-3"><Lock className="w-5 h-5 text-forge-cyan" /> Zero Third-Party Model Training</li>
            </ul>
          </div>

          <div className="p-8 rounded-3xl bg-forge-card border border-forge-border space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <span className="text-sm font-mono text-slate-300">Security Health Index</span>
              <span className="text-xs font-mono text-forge-emerald font-bold">100% Protected</span>
            </div>
            <div className="space-y-4 font-mono text-xs text-slate-400">
              <div className="flex justify-between p-3 rounded-lg bg-slate-900 border border-slate-800">
                <span>Auth Protocol</span>
                <span className="text-white">JWT + bcrypt Session Cookies</span>
              </div>
              <div className="flex justify-between p-3 rounded-lg bg-slate-900 border border-slate-800">
                <span>Vector Isolation</span>
                <span className="text-white">User-Scoped Metadata Filters</span>
              </div>
              <div className="flex justify-between p-3 rounded-lg bg-slate-900 border border-slate-800">
                <span>Audit Trail</span>
                <span className="text-white">Immutable Activity Log DB</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-20 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto w-full">
        <div className="text-center mb-12 space-y-2">
          <Badge variant="cyan">FREQUENTLY ASKED QUESTIONS</Badge>
          <h2 className="text-3xl font-bold text-white">Platform Intelligence FAQ</h2>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, idx) => (
            <div
              key={idx}
              className="rounded-2xl bg-forge-card border border-forge-border overflow-hidden transition-all duration-200"
            >
              <button
                onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
                className="w-full p-6 text-left font-semibold text-white flex items-center justify-between gap-4"
              >
                <span>{faq.q}</span>
                <ChevronDown className={`w-5 h-5 text-forge-cyan transition-transform duration-200 ${activeFaq === idx ? 'rotate-180' : ''}`} />
              </button>
              {activeFaq === idx && (
                <div className="px-6 pb-6 text-sm text-slate-300 border-t border-slate-800/80 pt-4 leading-relaxed">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      <Footer />
    </div>
  );
}
