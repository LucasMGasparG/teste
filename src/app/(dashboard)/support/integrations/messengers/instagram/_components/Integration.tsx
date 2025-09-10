'use client';

import { Loading } from '@/components/Loading';
import { AlertDestructive } from '@/components/ui/alert-destructive';
import { AlertWarning } from '@/components/ui/alert-warning';
import { Button } from '@/components/ui/button';
import { useMessengers } from '@/hooks/useMessengers';

import { InstagramDangerZone } from './DangerZone';
import { InstagramQueues } from './Queues';
import { InstagramSubscribes } from './Subscribes';
import { UpdateInstagramForm } from './UpdateForm';

type IProps = {
  id: string;
};

export function InstagramIntegration({ id }: IProps) {
  const {
    getMessenger: { data, isLoading, error, refetch },
  } = useMessengers({
    id,
    isAdmin: true,
  });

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

      {!data?.instagram && !error && (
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
          <UpdateInstagramForm messenger={data} />

          <InstagramSubscribes messenger={data} />

          <InstagramQueues messenger={data} />
        </>
      )}

      <InstagramDangerZone id={id} messenger={data} onUpdate={refetch} />
    </div>
  );
}
