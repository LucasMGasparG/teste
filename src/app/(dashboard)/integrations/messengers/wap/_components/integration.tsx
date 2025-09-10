'use client';

import { Loading } from '@/components/Loading';
import { AlertDestructive } from '@/components/ui/alert-destructive';
import { Button } from '@/components/ui/button';
import { useMessengers } from '@/hooks/useMessengers';

import { WapQrCode } from './QrCode';
import { WapQueues } from './Queues';
import { UpdateWapForm } from './UpdateForm';

type IProps = {
  id: string;
};

export function WapIntegration({ id }: IProps) {
  const {
    getMessenger: { data, isLoading, error, refetch },
  } = useMessengers({ id, isAdmin: false });

  if (error) {
    return (
      <div className="flex w-full flex-col items-center gap-4">
        <AlertDestructive title="Erro">
          Não foi possível buscar os dados desta integração
          <br />
          <br />
          Error code: {error.response?.data.code}
          <br />
          Trace ID: {error.response?.data.traceId}
        </AlertDestructive>

        <Button onClick={() => refetch()} className="w-fit" type="button">
          Tentar novamente
        </Button>
      </div>
    );
  }

  if (!data || isLoading) {
    return <Loading heightFull />;
  }

  return (
    <div className="w-full space-y-4">
      <WapQrCode messenger={data} />

      <UpdateWapForm messenger={data} />

      <WapQueues messenger={data} />
    </div>
  );
}
