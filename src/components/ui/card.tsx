import { ReactNode } from 'react';

import { cn } from '@/lib/utils';

type IProps = {
  children: ReactNode;
  className?: string;
};

export function Card({ children, className }: IProps) {
  return (
    <div
      className={cn(
        'bg-card text-card-foreground border-border space-y-4 rounded-xl border p-4 shadow-sm',
        className,
      )}
    >
      {children}
    </div>
  );
}
