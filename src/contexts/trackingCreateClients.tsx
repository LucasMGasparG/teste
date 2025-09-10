'use client';

import { useTranslations } from 'next-intl';
import {
  ReactNode,
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { toast } from 'sonner';

import { TrackingCreateClients } from '@/components/TrackingCreateClients';
import { useApiSocket } from '@/hooks/useApiSocket';
import { useAuth } from '@/hooks/useAuth';

type IContextData = {
  startTracking: (data: ITrackingType) => void;
};

type IProviderProps = {
  children: ReactNode;
};

type ITrackingType = 'assign_tags' | 'create';

export const TrackingCreateClientsContext = createContext({} as IContextData);

export function TrackingCreateClientsProvider({ children }: IProviderProps) {
  const t = useTranslations('TrackingCreateClientsContext');
  const { socket } = useApiSocket();
  const { user } = useAuth();
  const [errorsCount, setErrorsCount] = useState(0);
  const [successCount, setSuccessCount] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [isTracking, setIsTracking] = useState(false);
  const [type, setType] = useState<ITrackingType>('create');

  const startTracking = useCallback((data: ITrackingType) => {
    setErrorsCount(0);
    setSuccessCount(0);
    setIsFinished(false);
    setIsTracking(true);
    setType(data);
  }, []);

  const value = useMemo(() => ({ startTracking }), [startTracking]);

  useEffect(() => {
    if (socket && user) {
      const clientProcessStatusListener = `client_process_status:${user.id}`;
      const clientsProcessFinishedListener = `clients_process_finished:${user.id}`;

      if (!socket.hasListeners(clientProcessStatusListener)) {
        socket.on(clientProcessStatusListener, event => {
          if (event.status === 'error') {
            setErrorsCount(currentValue => currentValue + 1);
          } else {
            setSuccessCount(currentValue => currentValue + 1);
          }
        });
      }

      if (!socket.hasListeners(clientsProcessFinishedListener)) {
        socket.on(clientsProcessFinishedListener, data => {
          const message =
            data.type === 'create'
              ? t('create-clients-process-finish-message')
              : t('assign-tags-process-finish-message');

          toast.success(message);

          setIsFinished(true);
        });
      }
    }
  }, [socket, user]);

  return (
    <TrackingCreateClientsContext.Provider value={value}>
      {isTracking && (
        <TrackingCreateClients
          errorsCount={errorsCount}
          successCount={successCount}
          isFinished={isFinished}
          type={type}
          onClose={() => setIsTracking(false)}
        />
      )}

      {children}
    </TrackingCreateClientsContext.Provider>
  );
}
