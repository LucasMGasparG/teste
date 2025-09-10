import { useContext } from 'react';

import { TrackingServerProcessContext } from '@/contexts/trackingServerProcess';

export function useTrackingServerProcess() {
  const context = useContext(TrackingServerProcessContext);

  return context;
}
