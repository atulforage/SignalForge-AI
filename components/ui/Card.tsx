import React from 'react';
import { clsx } from 'clsx';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hoverEffect?: boolean;
  glow?: boolean;
}

export function Card({ children, className, hoverEffect = true, glow = false, ...props }: CardProps) {
  return (
    <div
      className={clsx(
        'rounded-2xl bg-forge-card/80 backdrop-blur-xl border border-forge-border p-6 shadow-xl transition-all duration-300',
        hoverEffect && 'hover:border-forge-cyan/40 hover:shadow-2xl hover:shadow-forge-cyan/10 hover:-translate-y-0.5',
        glow && 'neon-border-cyan',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
