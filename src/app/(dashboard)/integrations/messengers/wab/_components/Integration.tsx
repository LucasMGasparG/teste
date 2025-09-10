'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { toast } from 'sonner';

import { Loading } from '@/components/Loading';
import { AlertDestructive } from '@/components/ui/alert-destructive';
import { AlertWarning } from '@/components/ui/alert-warning';
import { Button } from '@/components/ui/button';
import { apiErrorHandler } from '@/errors/apiErrorHandler';
import { IFeatureType, useMessengers } from '@/hooks/useMessengers';
import { messengersApi } from '@/lib/messengersApi';

import { WabEmbeddedSignUpButton } from './EmbeddedSignUpButton';
import { WabManagement } from './Management';
import { WabQueues } from './Queues';
import { WabSubscribes } from './Subscribes';
import { UpdateWabForm } from './UpdateForm';

type IProps = {
  id: string;
};

type IEmbeddedSignUpResponse = IFbLoginResponse & {
  wabaId: string;
  phoneNumberId: string;
};

export function WabIntegration({ id }: IProps) {
  const t = useTranslations('WhatsAppBusinessDetailsPage');
  const tApiErrorHandlerFile = useTranslations('ApiErrorHandlerFile');
  const [traceId, setTraceId] = useState<string>();

  const [fbLoginResponse, setFbLoginResponse] =
    useState<IEmbeddedSignUpResponse>();
  const [finishingEmbeddedSignUp, setFinishingEmbeddedSignUp] = useState(false);

  const {
    getMessenger: { data, isLoading, error, refetch },
  } = useMessengers({ id, isAdmin: false });

  async function handleFinishEmbeddedSignUp(response: IEmbeddedSignUpResponse) {
    try {
      setFinishingEmbeddedSignUp(true);

      setFbLoginResponse(response);

      await messengersApi.post(`/integrations/${id}/link-to-messenger`, {
        messengerData: {
          code: response.authResponse.code,
          wabaId: response.wabaId,
          phoneNumberId: response.phoneNumberId,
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
          {error.response?.data.code}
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

  const features = data.features.find(
    feature =>
      feature.name === IFeatureType.AllowMarketingMessagesLiteAPI.toString(),
  )
    ? ['marketing_messages_lite', 'whatsapp_embedded_signup']
    : ['whatsapp_embedded_signup'];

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

      {!data.wab && (
        <AlertWarning title={t('integration-not-finished-title')}>
          <p className="max-w-3xl">
            {t('integration-not-finished-description')}
          </p>

          {fbLoginResponse && (
            <Button
              type="button"
              className="mt-8 w-fit px-10"
              onClick={() => handleFinishEmbeddedSignUp(fbLoginResponse)}
              isLoading={finishingEmbeddedSignUp}
            >
              {t('try-again')}
            </Button>
          )}

          {!fbLoginResponse && (
            <WabEmbeddedSignUpButton
              onError={() => toast.error(t('embedded-signup-error'))}
              onSignUp={handleFinishEmbeddedSignUp}
              className="mt-8 w-fit px-10 text-base"
              features={features}
            />
          )}
        </AlertWarning>
      )}

      {data.wab && (
        <>
          <UpdateWabForm messenger={data} />

          <WabSubscribes messenger={data} />

          <WabQueues messenger={data} />

          <WabManagement onUpdate={() => refetch()} messenger={data} />
        </>
      )}
    </div>
  );
}
