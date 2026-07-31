'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  MessageSquareText,
  FolderLock,
  FileSearch,
  ShieldAlert,
  Zap,
  FileSpreadsheet,
  LineChart,
  History,
  Settings,
  LogOut,
  Cpu,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '@/components/providers/AuthProvider';

const navItems = [
  { label: 'Overview', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Intelligence Chat', href: '/chat', icon: MessageSquareText },
  { label: 'Knowledge Vault', href: '/vault', icon: FolderLock },
  { label: 'Document Studio', href: '/studio', icon: FileSearch },
  { label: 'Risk Radar', href: '/risk-radar', icon: ShieldAlert },
  { label: 'Opportunity Engine', href: '/opportunity-engine', icon: Zap },
  { label: 'Decision Briefs', href: '/decision-briefs', icon: FileSpreadsheet },
  { label: 'Analytics', href: '/analytics', icon: LineChart },
  { label: 'Activity', href: '/activity', icon: History },
  { label: 'Settings', href: '/settings', icon: Settings },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { logout, user } = useAuth();

  return (
    <aside className="w-64 bg-forge-navy/95 border-r border-forge-border flex flex-col justify-between shrink-0 min-h-screen">
      <div>
        {/* Header / Logo */}
        <div className="p-6 border-b border-forge-border flex items-center gap-3">
          <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-forge-cyan via-forge-blue to-forge-violet p-0.5 shadow-md shadow-forge-cyan/20">
            <div className="w-full h-full bg-forge-dark rounded-[10px] flex items-center justify-center">
              <Cpu className="w-5 h-5 text-forge-cyan" />
            </div>
          </div>
          <div className="flex flex-col">
            <span className="text-base font-bold text-white tracking-tight">SignalForge <span className="text-forge-cyan text-xs font-mono">AI</span></span>
            <span className="text-[10px] text-slate-400 font-mono tracking-wider">ENT. INTELLIGENCE</span>
          </div>
        </div>

        {/* Navigation Items */}
        <div className="px-3 py-6 space-y-1">
          <p className="px-3 text-[10px] font-mono tracking-widest text-slate-500 uppercase mb-2">Main Navigation</p>
          {navItems.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group ${
                  isActive
                    ? 'bg-gradient-to-r from-forge-cyan/20 to-forge-blue/10 text-white border border-forge-cyan/40 shadow-lg shadow-forge-cyan/10'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/40'
                }`}
              >
                <Icon className={`w-4 h-4 transition-colors ${isActive ? 'text-forge-cyan' : 'text-slate-400 group-hover:text-forge-cyan'}`} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* User Info & Logout */}
      <div className="p-4 border-t border-forge-border space-y-3">
        <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-forge-cyan/20 border border-forge-cyan/30 flex items-center justify-center text-forge-cyan font-bold font-mono text-sm">
            {user?.name ? user.name[0].toUpperCase() : 'A'}
          </div>
          <div className="flex flex-col overflow-hidden">
            <span className="text-xs font-semibold text-white truncate">{user?.name || 'Analyst'}</span>
            <span className="text-[10px] text-slate-400 truncate">{user?.role || 'Executive'}</span>
          </div>
        </div>

        <button
          onClick={logout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 border border-rose-500/20 transition-all duration-200"
        >
          <LogOut className="w-3.5 h-3.5" /> Sign Out
        </button>
      </div>
    </aside>
  );
}
