'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { toast } from 'sonner';

import { Loading } from '@/components/Loading';
import { AlertDestructive } from '@/components/ui/alert-destructive';
import { AlertWarning } from '@/components/ui/alert-warning';
import { Button } from '@/components/ui/button';
import { apiErrorHandler } from '@/errors/apiErrorHandler';
import { useMessengers } from '@/hooks/useMessengers';
import { messengersApi } from '@/lib/messengersApi';

import { InstagramSignUpButton } from './ButtonLogin';
import { InstagramQueues } from './Queues';
import { InstagramSubscribes } from './Subscribes';
import { UpdateInstagramForm } from './UpdateForm';

type IProps = {
  id: string;
};

export function InstagramIntegration({ id }: IProps) {
  const t = useTranslations('WhatsAppBusinessDetailsPage');
  const tApiErrorHandlerFile = useTranslations('ApiErrorHandlerFile');

  const [fbLoginResponse, setFbLoginResponse] = useState<IFbLoginResponse>();
  const [finishingEmbeddedSignUp, setFinishingEmbeddedSignUp] = useState(false);
  const [traceId, setTraceId] = useState<string>();

  const {
    getMessenger: { data, isLoading, error, refetch },
  } = useMessengers({
    id,
    isAdmin: false,
  });

  async function handleFinishEmbeddedSignUp(response: IFbLoginResponse) {
    try {
      setFinishingEmbeddedSignUp(true);

      setFbLoginResponse(response);

      await messengersApi.post(`/integrations/${id}/link-to-messenger`, {
        messengerData: {
          code: response.authResponse.code,
        },
      });

      setTraceId(undefined);

      toast.success('Integração finalizada com sucesso');

      await refetch();
    } catch (err) {
      setTraceId(err.response?.data.traceId);

      const message = apiErrorHandler({
        errorCode: err.response?.data.code,
        defaultErrorMessage: t('update-integration-error'),
        t: tApiErrorHandlerFile,
      });

      toast.error(message);
    } finally {
      setFinishingEmbeddedSignUp(false);
    }
  }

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
      {traceId && (
        <AlertDestructive title="Ocorreu um erro">
          Não foi possível concluir o cadastro incorporado
          <br />
          <br />
          Trace ID: {traceId}
        </AlertDestructive>
      )}

      {!data.instagram && (
        <AlertWarning title={t('integration-not-finished-title')}>
          <p className="mb-8 max-w-3xl">
            {t('integration-not-finished-description')}
          </p>

          {fbLoginResponse && (
            <Button
              type="button"
              onClick={() => handleFinishEmbeddedSignUp(fbLoginResponse)}
              isLoading={finishingEmbeddedSignUp}
            >
              {t('try-again')}
            </Button>
          )}

          {!fbLoginResponse && (
            <InstagramSignUpButton
              onError={() => toast.error(t('embedded-signup-error'))}
              onSignUp={handleFinishEmbeddedSignUp}
            />
          )}
        </AlertWarning>
      )}

      {data.instagram && (
        <>
          <UpdateInstagramForm messenger={data} />

          <InstagramSubscribes messenger={data} />

          <InstagramQueues messenger={data} />
        </>
      )}
    </div>
  );
}
