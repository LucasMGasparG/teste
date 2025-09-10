import { useContext } from 'react';

import { ApiSocketContext } from '@/contexts/apiSocket';

export function useApiSocket() {
  const context = useContext(ApiSocketContext);

  return context;
}
