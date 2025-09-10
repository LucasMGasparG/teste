import { FormEventHandler, ReactNode } from 'react';

import { cn } from '@/lib/utils';

type IProps = {
  children: ReactNode;
  onSubmit: FormEventHandler<HTMLFormElement>;
  className?: string;
};

export function AuthForm({ children, onSubmit, className }: IProps) {
  return (
    <form
      onSubmit={onSubmit}
      className={cn(
        'bg-card border-border flex min-h-[600px] w-lg flex-col justify-center space-y-4 rounded-r-xl border p-10',
        className,
      )}
    >
      {children}
    </form>
  );
}
