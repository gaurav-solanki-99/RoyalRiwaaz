import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@wedding/shared-utils';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export function Card({ className, children, ...props }: CardProps) {
  return (
    <div
      className={cn('rounded-xl border border-stone-200/80 bg-white p-6 shadow-sm', className)}
      {...props}
    >
      {children}
    </div>
  );
}
