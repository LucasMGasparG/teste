'use client';

import { useEffect, useState } from 'react';

import { Loading } from '@/components/Loading';
import { AlertDestructive } from '@/components/ui/alert-destructive';
import { AlertInfo } from '@/components/ui/alert-info';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ITrigger, useTriggers } from '@/hooks/useTriggers';

import { AddCompanyTriggerModal } from './AddTriggerModal';
import { DeleteCompanyTriggerModal } from './DeleteTriggerModal';
import { UpdateCompanyTriggerModal } from './UpdateTriggerModal';
import { CompanyWebhookCard } from './WebhookCard';

type ICompanyTriggersSectionProps = {
  companyId: string;
};

export function CompanyTriggersSection({
  companyId,
}: ICompanyTriggersSectionProps) {
  const [modalIsOpen, setModalIsOpen] = useState(false);
  const [updateTriggerModalIsOpen, setUpdateTriggerModalIsOpen] =
    useState(false);
  const [deleteTriggerModalIsOpen, setDeleteTriggerModalIsOpen] =
    useState(false);
  const [triggerToUpdate, setTriggerToUpdate] = useState<ITrigger>();
  const [triggerIdToDelete, setTriggerIdToDelete] = useState<string>();

  const {
    query: { data: triggers, isLoading, error, refetch },
  } = useTriggers({ companyId });

  function handleOpenDeleteTriggerModal(id: string) {
    setTriggerIdToDelete(id);
    setDeleteTriggerModalIsOpen(true);
  }

  function handleOpenUpdateTriggerModal(trigger: ITrigger) {
    setTriggerToUpdate(trigger);
    setUpdateTriggerModalIsOpen(true);
  }

  useEffect(() => {
    if (!updateTriggerModalIsOpen) {
      setTriggerToUpdate(undefined);
    }
  }, [updateTriggerModalIsOpen]);

  useEffect(() => {
    if (!deleteTriggerModalIsOpen) {
      setTriggerIdToDelete(undefined);
    }
  }, [deleteTriggerModalIsOpen]);

  if (!error && (!triggers || isLoading)) {
    return (
      <Card>
        <Loading heightFull />
      </Card>
    );
  }

  return (
    <Card>
      <div className="flex items-center justify-between">
        <h1 className="text-secondary-foreground text-xl font-medium">
          Triggers
        </h1>

        {!error && (
          <Button type="button" onClick={() => setModalIsOpen(true)}>
            Adicionar trigger
          </Button>
        )}
      </div>

      <hr className="mt-2 mb-4" />

      {error ? (
        <div className="flex flex-col items-center space-y-4">
          <AlertDestructive title="Ocorreu um erro">
            Erro ao buscar os dados API para a sua empresa
            <br />
            <br />
            {error.response?.data.code}
          </AlertDestructive>

          <Button onClick={() => refetch()} className="w-fit" type="button">
            Tentar novamente
          </Button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {triggers.map(trigger => (
              <CompanyWebhookCard
                key={trigger.id}
                webhook={trigger}
                onRemove={handleOpenDeleteTriggerModal}
                onUpdate={handleOpenUpdateTriggerModal}
              />
            ))}
          </div>

          {triggers.length === 0 && (
            <AlertInfo title="Sem dados">
              Não encontramos nenhuma trigger
            </AlertInfo>
          )}

          <AddCompanyTriggerModal
            companyId={companyId}
            isOpen={modalIsOpen}
            onClose={() => setModalIsOpen(false)}
          />

          {triggerToUpdate && (
            <UpdateCompanyTriggerModal
              companyId={companyId}
              trigger={triggerToUpdate}
              isOpen={updateTriggerModalIsOpen}
              onClose={() => setUpdateTriggerModalIsOpen(false)}
            />
          )}

          <DeleteCompanyTriggerModal
            isOpen={deleteTriggerModalIsOpen}
            onClose={() => setDeleteTriggerModalIsOpen(false)}
            triggerId={triggerIdToDelete}
          />
        </>
      )}
    </Card>
  );
}
