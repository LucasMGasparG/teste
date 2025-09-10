'use client';

import { QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { ReactNode, useState } from 'react';

import { NavBar } from '@/components/layouts/dashboard/NavBar';
import { ApiSocketProvider } from '@/contexts/apiSocket';
import { TrackingCreateClientsProvider } from '@/contexts/trackingCreateClients';
import { TrackingServerProcessProvider } from '@/contexts/trackingServerProcess';
import { queryClient } from '@/lib/queryClient';

type ILayoutProps = {
  children: ReactNode;
};

export default function Layout({ children }: ILayoutProps) {
  const [showMenu, setShowMenu] = useState(true);

  return (
    <QueryClientProvider client={queryClient}>
      <ApiSocketProvider>
        <div
          data-show-menu={showMenu}
          className="relative min-h-screen data-[show-menu=true]:pt-[92px]"
        >
          <NavBar showMenu={showMenu} toggleShowMenu={setShowMenu} />

          <TrackingServerProcessProvider>
            <TrackingCreateClientsProvider>
              {children}
            </TrackingCreateClientsProvider>
          </TrackingServerProcessProvider>
        </div>
      </ApiSocketProvider>

      <ReactQueryDevtools />
    </QueryClientProvider>
  );
}
