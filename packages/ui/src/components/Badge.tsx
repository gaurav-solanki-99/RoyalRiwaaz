import type { ReactNode } from 'react';
import { cn } from '@wedding/shared-utils';

export interface BadgeProps {
  tone?: 'neutral' | 'gold' | 'success' | 'warning' | 'danger' | 'info';
  className?: string;
  children: ReactNode;
}

const toneClasses: Record<NonNullable<BadgeProps['tone']>, string> = {
  neutral: 'bg-slate-100 text-slate-700',
  gold: 'bg-amber-100 text-amber-900',
  success: 'bg-emerald-100 text-emerald-800',
  warning: 'bg-orange-100 text-orange-800',
  danger: 'bg-rose-100 text-rose-800',
  info: 'bg-indigo-100 text-indigo-800',
};

export function Badge({ tone = 'neutral', className, children }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
        toneClasses[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
