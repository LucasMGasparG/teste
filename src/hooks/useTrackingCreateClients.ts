import { useContext } from 'react';

import { TrackingCreateClientsContext } from '@/contexts/trackingCreateClients';

export function useTrackingCreateClients() {
  const context = useContext(TrackingCreateClientsContext);

  return context;
}
