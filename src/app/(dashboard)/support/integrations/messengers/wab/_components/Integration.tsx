'use client';

import { Loading } from '@/components/Loading';
import { AlertDestructive } from '@/components/ui/alert-destructive';
import { AlertWarning } from '@/components/ui/alert-warning';
import { Button } from '@/components/ui/button';
import { useMessengers } from '@/hooks/useMessengers';

import { WabDangerZone } from './DangerZone';
import { WabManagement } from './Management';
import { WabQueues } from './Queues';
import { WabSubscribes } from './Subscribes';
import { UpdateWabForm } from './UpdateForm';

type IProps = {
  id: string;
};

export function WabIntegration({ id }: IProps) {
  const {
    getMessenger: { data, isLoading, error, refetch },
  } = useMessengers({ id, isAdmin: true });

  if (isLoading) {
    return <Loading heightFull />;
  }

  return (
    <div className="w-full space-y-4">
      {error && (
        <>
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
        </>
      )}

      {!data?.wab && !error && (
        <AlertWarning title="Fluxo de integração não concluído!">
          <p className="max-w-3xl">
            A integração foi criada com sucesso, agora o cliente precisa
            realizar o fluxo através do nosso cadastro incorporado para
            finalizar a integração
          </p>
        </AlertWarning>
      )}

      {data && (
        <>
          <UpdateWabForm messenger={data} />

          <WabSubscribes messenger={data} />

          <WabQueues messenger={data} />

          <WabManagement messenger={data} />
        </>
      )}

      <WabDangerZone id={id} messenger={data} />
    </div>
  );
}
