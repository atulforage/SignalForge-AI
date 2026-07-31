import React from 'react';
import { clsx } from 'clsx';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'cyan' | 'violet' | 'emerald' | 'rose' | 'amber' | 'neutral';
  className?: string;
}

export function Badge({ children, variant = 'cyan', className }: BadgeProps) {
  const variants = {
    cyan: 'bg-forge-cyan/15 text-forge-cyan-glow border-forge-cyan/30',
    violet: 'bg-forge-violet/15 text-violet-300 border-forge-violet/30',
    emerald: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    rose: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
    amber: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    neutral: 'bg-slate-800 text-slate-300 border-slate-700',
  };

  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold font-mono border backdrop-blur-sm',
        variants[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
