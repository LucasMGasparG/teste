import { ReactNode } from 'react';

import { Button } from '@/components/ui/button';

type IProps = React.ComponentProps<'button'> & {
  children: ReactNode;
  isLoading?: boolean;
  variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost';
};

export function ButtonIcon({
  children,
  variant = 'secondary',
  isLoading,
  ...props
}: IProps) {
  return (
    <Button variant={variant} isLoading={isLoading} size="icon" {...props}>
      {children}
    </Button>
  );
}
