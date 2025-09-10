'use client';

import { useEffect, useState } from 'react';
import { toast } from 'sonner';

import { Loading } from '@/components/Loading';
import { AlertDestructive } from '@/components/ui/alert-destructive';
import { AlertInfo } from '@/components/ui/alert-info';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { envs } from '@/envs';
import { apiErrorHandler } from '@/errors/apiErrorHandler';
import { ITrigger, useTriggers } from '@/hooks/useTriggers';
import { IWebhook, useWebhooks } from '@/hooks/useWebhooks';
import { api } from '@/lib/api';
import { queryClient } from '@/lib/queryClient';

import { AddCompanyWebhookModal } from './AddWebhookModal';
import { DeleteCompanyWebhookModal } from './DeleteWebhookModal';
import { UpdateCompanyWebhookModal } from './UpdateWebhookModal';
import { CompanyWebhookCard } from './WebhookCard';

type ICompanyWebhooksSectionProps = {
  companyId: string;
};

export function CompanyWebhooksSection({
  companyId,
}: ICompanyWebhooksSectionProps) {
  const [modalIsOpen, setModalIsOpen] = useState(false);
  const [exportingWebhooks, setExportingWebhooks] = useState(false);
  const [updateWebhookModalIsOpen, setUpdateWebhookModalIsOpen] =
    useState(false);
  const [deleteWebhookModalIsOpen, setDeleteWebhookModalIsOpen] =
    useState(false);
  const [webhookToUpdate, setWebhookToUpdate] = useState<IWebhook>();
  const [webhookIdToDelete, setWebhookIdToDelete] = useState<string>();

  const {
    query: { data: webhooks, isLoading, isFetching, error, refetch },
    update,
  } = useWebhooks({ companyId });
  const {
    query: { data: triggers, isLoading: triggersLoading, error: triggersError },
  } = useTriggers({ companyId });

  function handleConfirmDeleteWebhookModal(id: string) {
    setWebhookIdToDelete(id);
    setDeleteWebhookModalIsOpen(true);
  }

  function handleOpenUpdateWebhookModal(webhook: IWebhook) {
    setWebhookToUpdate(webhook);
    setUpdateWebhookModalIsOpen(true);
  }

  async function handleToggleStatus(webhook: IWebhook) {
    try {
      await update.mutateAsync({
        ...webhook,
        status: webhook.status === 'enable' ? 'disable' : 'enable',
        companyId,
      });

      await refetch();

      toast.success('Status do webhook alterado com sucesso');
    } catch (err) {
      const message = apiErrorHandler({
        errorCode: err.response?.data?.code,
        defaultErrorMessage: 'Erro ao alterar o status do webhook',
      });

      toast.error(message);
    }
  }

  async function handleSetupTriggers() {
    try {
      setExportingWebhooks(true);

      await api.post('/triggers/setup', {
        companyId,
      });

      await queryClient.invalidateQueries(['webhooks']);
      await queryClient.invalidateQueries(['triggers']);

      toast.success('Webhooks exportados com sucesso');
    } catch (err) {
      const message = apiErrorHandler({
        errorCode: err.response?.data?.code,
        defaultErrorMessage: 'Erro ao exportar webhooks',
      });

      toast.error(message);
    } finally {
      setExportingWebhooks(false);
    }
  }

  useEffect(() => {
    if (!updateWebhookModalIsOpen) {
      setWebhookToUpdate(undefined);
    }
  }, [updateWebhookModalIsOpen]);

  useEffect(() => {
    if (!deleteWebhookModalIsOpen) {
      setWebhookIdToDelete(undefined);
    }
  }, [deleteWebhookModalIsOpen]);

  if (
    (!error || !triggersError) &&
    (!webhooks || isLoading || triggersLoading)
  ) {
    return (
      <Card>
        <Loading heightFull />
      </Card>
    );
  }

  const url = `${envs.NEXT_PUBLIC_API_URL}/triggers/webhook/${companyId}`;

  const canExportWebhooks = webhooks
    ? !webhooks.find(webhook => webhook.url === url)
    : true;

  const missingEventsReduce = (data: ITrigger[]) =>
    data.reduce((acc, trigger) => {
      const triggerWebhook = webhooks?.find(webhook => webhook.url === url);

      if (triggerWebhook) {
        acc.push(
          ...trigger.events.filter(
            event => !triggerWebhook.events.includes(event),
          ),
        );
      }

      return acc;
    }, [] as string[]);

  const missingWebhooksEvents = triggers ? missingEventsReduce(triggers) : [];

  return (
    <Card>
      <div className="flex items-center justify-between">
        <h1 className="text-secondary-foreground text-xl font-medium">
          Webhooks
        </h1>

        <div className="flex items-center gap-2">
          <Button
            disabled={exportingWebhooks || !canExportWebhooks}
            type="button"
            onClick={handleSetupTriggers}
            isLoading={exportingWebhooks}
          >
            Exportar para triggers
          </Button>

          <Button type="button" onClick={() => setModalIsOpen(true)}>
            Adicionar webhook
          </Button>
        </div>
      </div>

      <hr className="border-border mt-2 mb-4" />

      {!error ? (
        <>
          {missingWebhooksEvents.length > 0 && (
            <AlertDestructive title="Divergência de eventos">
              <p className="mb-4 max-w-4xl">
                Você possui os seguintes eventos cadastrados em suas triggers
                que não estão cadastrado no webhook:{' '}
                <strong>&quot;{url}&quot;</strong>. Corrija isso ou o sistema
                pode não funcionar corretamente
              </p>

              <div className="flex max-w-4xl flex-wrap gap-2">
                {missingWebhooksEvents.map(event => (
                  <Badge key={event}>{event}</Badge>
                ))}
              </div>
            </AlertDestructive>
          )}

          <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
            {webhooks.map(webhook => (
              <CompanyWebhookCard
                key={webhook.id}
                webhook={webhook}
                isLoading={isLoading || isFetching}
                toggleActive={() => handleToggleStatus(webhook)}
                onRemove={handleConfirmDeleteWebhookModal}
                onUpdate={handleOpenUpdateWebhookModal}
              />
            ))}
          </div>

          {webhooks.length === 0 && (
            <AlertInfo title="Sem dados">
              Não encontramos nenhum webhook
            </AlertInfo>
          )}

          <AddCompanyWebhookModal
            companyId={companyId}
            isOpen={modalIsOpen}
            onClose={() => setModalIsOpen(false)}
          />

          {webhookToUpdate && (
            <UpdateCompanyWebhookModal
              companyId={companyId}
              webhook={webhookToUpdate}
              isOpen={updateWebhookModalIsOpen}
              onClose={() => setUpdateWebhookModalIsOpen(false)}
            />
          )}

          <DeleteCompanyWebhookModal
            isOpen={deleteWebhookModalIsOpen}
            onClose={() => setDeleteWebhookModalIsOpen(false)}
            webhookId={webhookIdToDelete}
            companyId={companyId}
          />
        </>
      ) : (
        <div className="flex w-full flex-col items-center gap-4">
          <AlertDestructive title="Erro">
            Não foi possível buscar os webhooks dessa empresa
            <br />
            <br />
            Error code: {error.response?.data.code}
          </AlertDestructive>

          <Button onClick={() => refetch()} type="button">
            Tentar novamente
          </Button>
        </div>
      )}
    </Card>
  );
}
