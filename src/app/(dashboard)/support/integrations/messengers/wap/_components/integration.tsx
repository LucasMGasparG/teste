'use client';

import { Loading } from '@/components/Loading';
import { AlertDestructive } from '@/components/ui/alert-destructive';
import { AlertWarning } from '@/components/ui/alert-warning';
import { Button } from '@/components/ui/button';
import { useMessengers } from '@/hooks/useMessengers';

import { WapDangerZone } from './DangerZone';
import { WapFeaturesForm } from './FeaturesForm';
import { WapQrCode } from './QrCode';
import { WapQueues } from './Queues';
import { UpdateWapForm } from './UpdateForm';

type IProps = {
  id: string;
};

export function WapIntegration({ id }: IProps) {
  const {
    getMessenger: { data, isLoading, error, refetch },
  } = useMessengers({ id, isAdmin: true });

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
      {!data.wap && (
        <AlertWarning title="Fluxo de integração não concluído!">
          <p className="max-w-3xl">
            A integração foi criada com sucesso, agora o cliente precisa
            finalizar a integração do lado dele para começar a enviar mensagens
          </p>
        </AlertWarning>
      )}

      <WapQrCode messenger={data} />

      <UpdateWapForm messenger={data} />

      <WapFeaturesForm messenger={data} />

      <WapQueues messenger={data} />

      <WapDangerZone messenger={data} />
    </div>
  );
}
