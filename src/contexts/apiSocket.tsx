'use client';

import { ReactNode, createContext, useEffect, useMemo, useState } from 'react';
import { Socket, io } from 'socket.io-client';

import { envs } from '@/envs';

type IApiSocketContextValues = {
  socket?: Socket;
};

type IApiSocketProviderProps = {
  children: ReactNode;
};

export const ApiSocketContext = createContext({} as IApiSocketContextValues);

export function ApiSocketProvider({ children }: IApiSocketProviderProps) {
  const [socket, setSocket] = useState<Socket>();

  useEffect(() => {
    if (!socket) {
      setSocket(
        io(envs.NEXT_PUBLIC_API_WS_URL, {
          transports: ['websocket'],
          withCredentials: true,
          reconnectionAttempts: 3,
        }),
      );
    }

    return () => {
      socket?.disconnect();
      setSocket(undefined);
    };
  }, []);

  const value = useMemo(() => ({ socket }), [socket]);

  return (
    <ApiSocketContext.Provider value={value}>
      {children}
    </ApiSocketContext.Provider>
  );
}
