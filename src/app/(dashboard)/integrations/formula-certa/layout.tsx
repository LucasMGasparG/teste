import { ReactNode } from 'react';

import { FormulaCertaProvider } from '@/contexts/formulaCerta';

type ILayoutProps = {
  children: ReactNode;
};

export default function Layout({ children }: ILayoutProps) {
  return <FormulaCertaProvider>{children}</FormulaCertaProvider>;
}
