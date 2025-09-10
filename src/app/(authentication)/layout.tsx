import { ReactNode } from 'react';

import { LanguageSelector } from '@/components/layouts/dashboard/NavBar/LanguageSelector';

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center space-y-8 bg-[url('/assets/waves.svg')] bg-cover bg-bottom bg-no-repeat p-12">
      <div className="fixed top-8 right-8 flex gap-4">
        <LanguageSelector />
      </div>

      {children}
    </div>
  );
}
