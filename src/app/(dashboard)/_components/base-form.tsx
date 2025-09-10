import { FormEventHandler, ReactNode } from 'react';

import { cn } from '@/lib/utils';

type IProps = {
  children: ReactNode;
  onSubmit: FormEventHandler<HTMLFormElement>;
  className?: string;
};

export function BaseForm({ children, onSubmit, className }: IProps) {
  return (
    <form
      onSubmit={onSubmit}
      className={cn(
        'bg-card border-border mx-auto w-full max-w-2xl space-y-4 rounded-xl border p-4 shadow-sm',
        className,
      )}
    >
      {children}
    </form>
  );
}
