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

import { TrackingServerProcess } from '@/components/TrackingServerProcess';
import { useApiSocket } from '@/hooks/useApiSocket';
import { useAuth } from '@/hooks/useAuth';

type IEvent = {
  status: 'error' | 'success' | 'finished';
  count: number;
  errorReport?: unknown;
};

type IContextData = {
  startTracking: (name: string) => void;
};

type IProviderProps = {
  children: ReactNode;
};

export const TrackingServerProcessContext = createContext({} as IContextData);

export function TrackingServerProcessProvider({ children }: IProviderProps) {
  const t = useTranslations('TrackingServerProcessContext');
  const { socket } = useApiSocket();
  const { user } = useAuth();
  const [errorsCount, setErrorsCount] = useState(0);
  const [successCount, setSuccessCount] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [isTracking, setIsTracking] = useState(false);
  const [processName, setProcessName] = useState('');
  const [errorReport, setErrorReport] = useState<unknown[]>([]);

  const startTracking = useCallback((name: string) => {
    setErrorsCount(0);
    setSuccessCount(0);
    setIsFinished(false);
    setIsTracking(true);
    setProcessName(name);
    setErrorReport([]);
  }, []);

  const value = useMemo(() => ({ startTracking }), [startTracking]);

  useEffect(() => {
    if (socket && user) {
      const serverProcessListener = `server_process:${user.id}`;

      if (!socket.hasListeners(serverProcessListener)) {
        socket.on(serverProcessListener, (event: IEvent) => {
          if (event.status === 'error') {
            setErrorsCount(currentValue => currentValue + event.count);

            if (event.errorReport) {
              setErrorReport(currentValue => [
                ...currentValue,
                event.errorReport,
              ]);
            }
          } else if (event.status === 'success') {
            setSuccessCount(currentValue => currentValue + event.count);
          } else if (event.status === 'finished') {
            setSuccessCount(currentValue => currentValue + event.count);

            const message = t('process-finish-message', {
              name: processName,
            });

            toast.success(message);

            setIsFinished(true);
          }
        });
      }
    }
  }, [socket, user]);

  return (
    <TrackingServerProcessContext.Provider value={value}>
      {isTracking && (
        <TrackingServerProcess
          processName={processName}
          errorsCount={errorsCount}
          successCount={successCount}
          isFinished={isFinished}
          onClose={() => setIsTracking(false)}
          errorReport={
            errorReport.length ? JSON.stringify(errorReport) : undefined
          }
        />
      )}

      {children}
    </TrackingServerProcessContext.Provider>
  );
}
