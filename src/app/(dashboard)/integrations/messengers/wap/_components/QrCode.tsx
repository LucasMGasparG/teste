'use client';

import { Power, RefreshCw } from 'lucide-react';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

import { Loading } from '@/components/Loading';
import { AlertDestructive } from '@/components/ui/alert-destructive';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { ButtonIcon } from '@/components/ui/button-icon';
import { Card } from '@/components/ui/card';
import { envs } from '@/envs';
import { apiErrorHandler } from '@/errors/apiErrorHandler';
import { IMessenger } from '@/hooks/useMessengers';
import { messengersApi } from '@/lib/messengersApi';

type IStatus = 'qr-code' | 'open' | 'close' | 'connecting';

type IProps = {
  messenger: IMessenger;
};

const toastStatusMessages = {
  'qr-code': {
    title: 'QR Code atualizado',
  },
  close: {
    title: 'Sessão desconectada',
  },
  open: {
    title: 'Sessão conectada',
  },
  connecting: {
    title: 'Conectando...',
  },
};

const statusColor = {
  'qr-code': 'text-blue-600 dark:text-blue-400/80',
  close: 'text-destructive dark:text-destructive/80',
  open: 'text-green-600 dark:text-green-400/80',
  connecting: 'text-blue-600 dark:text-blue-400/80',
};

const statusText = {
  'qr-code': 'Aguardando leitura do QR Code',
  close: 'Desconectado',
  open: 'Conectado',
  connecting: 'Conectando...',
};

export function WapQrCode({ messenger }: IProps) {
  const [modalIsOpen, setModalIsOpen] = useState(false);
  const [qrCode, setQrCode] = useState<string>('');
  const [synced, setSynced] = useState<boolean>();
  const [connectionError, setConnectionError] = useState<string>();
  const [traceId, setTraceId] = useState<string>();
  const [status, setStatus] = useState<IStatus>('connecting');

  async function handleDisconnectSession() {
    try {
      await messengersApi.post(`/wap/${messenger.id}/disconnect`);

      setModalIsOpen(false);
    } catch (error) {
      const message = apiErrorHandler({
        errorCode: error.response.data.code,
        defaultErrorMessage: 'Erro ao desconectar sessão',
      });

      toast.error(message);
    }
  }

  async function handleRestartSession() {
    try {
      await messengersApi.post(`/wap/${messenger.id}/restart`);
    } catch (error) {
      const message = apiErrorHandler({
        errorCode: error.response.data.code,
        defaultErrorMessage: 'Erro ao reiniciar sessão',
      });

      toast.error(message);
    }
  }

  async function handleConnectSession() {
    try {
      setStatus('connecting');

      const response = await messengersApi.post(`/wap/${messenger.id}/connect`);

      setStatus(response.data.status);
      setSynced(response.data.isSynced);
      setQrCode(response.data.qrCode);

      setConnectionError(undefined);
      setTraceId(undefined);
    } catch (error) {
      const message = apiErrorHandler({
        errorCode: error.response.data.code,
        defaultErrorMessage: 'Erro ao conectar sessão',
      });

      toast.error(message);

      setTraceId(error.response.data.traceId);
      setConnectionError(error.response.data.code);
      setStatus('close');
    }
  }

  useEffect(() => {
    const eventSource = new EventSource(
      `${envs.NEXT_PUBLIC_MESSENGERS_API_URL}/wap/${messenger.id}/events`,
    );

    eventSource.addEventListener('session-status', event => {
      const parsedData = JSON.parse(event.data);

      setConnectionError(undefined);
      setTraceId(undefined);

      const message = toastStatusMessages[parsedData.status as IStatus];

      toast.success(message.title);

      setStatus(parsedData.status);
      setSynced(parsedData.isSynced);
    });

    eventSource.addEventListener('qr-code', event => {
      setQrCode(event.data);
    });

    eventSource.onopen = () => {
      toast.success('Ouvindo eventos da sessão...');

      void handleConnectSession();
    };

    eventSource.onerror = () => {
      toast.error(`Erro ao tentar ouvir eventos da sessão`);

      setConnectionError('Erro ao tentar ouvir eventos da sessão');

      eventSource.close();
    };

    return () => {
      eventSource.close();
    };
  }, []);

  if (connectionError) {
    return (
      <Card>
        <AlertDestructive title="Erro">
          Erro ao conectar sessão, tente novamente
          <br />
          <br />
          Error code: {connectionError}
          <br />
          Trace ID: {traceId}
        </AlertDestructive>

        <Button
          type="button"
          onClick={handleConnectSession}
          isLoading={status === 'connecting'}
        >
          Conectar
        </Button>
      </Card>
    );
  }

  if (status === 'connecting') {
    return <Loading heightFull />;
  }

  if (!synced) {
    return (
      <Card className="flex flex-col items-center">
        <p className={`${statusColor[status as IStatus]} font-medium`}>
          {statusText[status as IStatus]}
        </p>

        <div className="relative h-64 w-64">
          <Image
            src={qrCode}
            alt="QR Code do WhatsApp"
            className="absolute inset-0 rounded-xl"
            height={256}
            width={256}
            unoptimized
          />

          <div
            data-status={status}
            className="bg-secondary hidden h-full w-full items-center justify-center data-[status=close]:flex data-[status=close]:backdrop-blur-[4px]"
          >
            <button
              type="button"
              onClick={handleConnectSession}
              className="group rounded-lg px-5 py-2 text-center font-bold transition-colors"
            >
              <RefreshCw className="mx-auto text-4xl group-hover:animate-spin" />
              Reconectar
            </button>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card className="flex flex-col items-center">
      <p className={`${statusColor[status as IStatus]} font-medium`}>
        {statusText[status as IStatus]}
      </p>

      <div className="flex gap-4">
        <ButtonIcon
          type="button"
          aria-label="Reinciar sessão"
          onClick={handleRestartSession}
          disabled={status !== 'open'}
        >
          <RefreshCw />
        </ButtonIcon>

        <ButtonIcon
          type="button"
          aria-label="Desconectar sessão"
          className="text-xl"
          onClick={() => setModalIsOpen(true)}
        >
          <Power />
        </ButtonIcon>
      </div>

      <AlertDialog open={modalIsOpen} onOpenChange={setModalIsOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Desconectar sessão</AlertDialogTitle>
            <AlertDialogDescription>
              Deseja realmente desconectar sua sessão? O fluxo de mensagens será
              interrompido!
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDisconnectSession}>
              Desconectar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}
