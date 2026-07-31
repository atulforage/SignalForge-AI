'use client';

import Link from 'next/link';
import { Shield, Cpu, ArrowRight } from 'lucide-react';
import { useAuth } from '@/components/providers/AuthProvider';

export default function Navbar() {
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-50 backdrop-blur-xl bg-forge-dark/80 border-b border-forge-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Animated SignalForge Logo */}
        <Link href="/" className="flex items-center gap-3 group">
          <div className="relative flex items-center justify-center w-11 h-11 rounded-xl bg-gradient-to-br from-forge-cyan via-forge-blue to-forge-violet p-0.5 shadow-lg shadow-forge-cyan/20 group-hover:scale-105 transition-transform duration-300">
            <div className="w-full h-full bg-forge-dark rounded-[10px] flex items-center justify-center">
              <Cpu className="w-6 h-6 text-forge-cyan animate-pulse" />
            </div>
          </div>
          <div className="flex flex-col">
            <span className="text-xl font-bold tracking-tight text-white flex items-center gap-1">
              SignalForge <span className="text-forge-cyan font-mono text-xs px-1.5 py-0.5 rounded bg-forge-cyan/10 border border-forge-cyan/30">AI</span>
            </span>
            <span className="text-[10px] text-slate-400 font-mono tracking-wider uppercase">Enterprise Decision Intelligence</span>
          </div>
        </Link>

        {/* Navigation Links */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-300">
          <a href="#features" className="hover:text-forge-cyan transition-colors">Features</a>
          <a href="#rag-workflow" className="hover:text-forge-cyan transition-colors">RAG Workflow</a>
          <a href="#use-cases" className="hover:text-forge-cyan transition-colors">Use Cases</a>
          <a href="#security" className="hover:text-forge-cyan transition-colors flex items-center gap-1.5">
            <Shield className="w-4 h-4 text-forge-cyan" /> Security
          </a>
          <a href="#faq" className="hover:text-forge-cyan transition-colors">FAQ</a>
        </nav>

        {/* Action Buttons */}
        <div className="flex items-center gap-4">
          {user ? (
            <Link
              href="/dashboard"
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-forge-cyan to-forge-blue text-slate-950 font-semibold text-sm shadow-lg shadow-forge-cyan/20 hover:shadow-forge-cyan/40 hover:scale-105 transition-all duration-300 flex items-center gap-2"
            >
              Launch Platform <ArrowRight className="w-4 h-4" />
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="text-sm font-semibold text-slate-300 hover:text-white px-4 py-2 rounded-lg hover:bg-slate-800/50 transition-colors"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-forge-cyan via-forge-blue to-forge-violet text-white font-semibold text-sm shadow-lg shadow-forge-cyan/25 hover:shadow-forge-cyan/40 hover:scale-105 transition-all duration-300 flex items-center gap-2"
              >
                Start Building Intelligence <ArrowRight className="w-4 h-4" />
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
