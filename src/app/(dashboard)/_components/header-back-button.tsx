'use client';

import { useRouter } from 'next/navigation';
import { ReactNode } from 'react';

import { Button } from '@/components/ui/button';

type IChildren = {
  children: ReactNode;
};

export function HeaderBackButton({ children }: IChildren) {
  const router = useRouter();

  return (
    <Button type="button" onClick={() => router.back()}>
      {children}
    </Button>
  );
}
