'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';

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
import { apiErrorHandler } from '@/errors/apiErrorHandler';
import { IMessenger, useMessengers } from '@/hooks/useMessengers';
import { messengersApi } from '@/lib/messengersApi';

import { DangerZone } from '../../_components/danger-zone';

type IProps = {
  messenger: IMessenger;
};

export function WapDangerZone({ messenger }: IProps) {
  const router = useRouter();

  const [deleteMessengerModalIsOpen, setDeleteMessengerModalIsOpen] =
    useState(false);
  const [cleanQueuesModalIsOpen, setCleanQueuesModalIsOpen] = useState(false);
  const [isPerformAction, setIsPerformAction] = useState(false);

  const { deleteMessenger } = useMessengers();

  function handleDeleteMessenger() {
    setIsPerformAction(true);

    toast.promise(deleteMessenger.mutateAsync(messenger.id), {
      loading: 'Deletando mensageiro...',
      success: () => {
        router.push('/support/integrations/messengers');

        return 'Mensageiro deletada com sucesso';
      },
      error: err => {
        const message = apiErrorHandler({
          errorCode: err.response?.data.code,
          defaultErrorMessage: 'Erro ao deletar mensageiro',
        });

        return message;
      },
      finally: () => setIsPerformAction(false),
    });
  }

  function handleCleanQueues() {
    setIsPerformAction(true);

    toast.promise(
      messengersApi.post(`/integrations/${messenger.id}/purge-queues`),
      {
        loading: 'Limpando filas...',
        success: 'Filas limpas com sucesso',
        error: err => {
          const message = apiErrorHandler({
            errorCode: err.response?.data.code,
            defaultErrorMessage: 'Erro ao limpar as filas',
          });

          return message;
        },
        finally: () => setIsPerformAction(false),
      },
    );
  }

  return (
    <DangerZone.Root>
      <DangerZone.Title>Zona de perigo</DangerZone.Title>

      <DangerZone.GroupSeparator />

      <DangerZone.Group>
        <div>
          <DangerZone.GroupTitle>Limpar filas</DangerZone.GroupTitle>

          <DangerZone.GroupDescription>
            Ao limpar todas as filas, não será possível recuperar as mensagens.
          </DangerZone.GroupDescription>
        </div>

        <Button
          type="button"
          variant="destructive"
          className="max-w-fit"
          isLoading={isPerformAction}
          onClick={() => setCleanQueuesModalIsOpen(true)}
          disabled={!messenger.wab}
        >
          Limpar
        </Button>
      </DangerZone.Group>

      <DangerZone.GroupSeparator />

      <DangerZone.Group>
        <div>
          <DangerZone.GroupTitle>Migrar integração</DangerZone.GroupTitle>

          <DangerZone.GroupDescription>
            Ao deletar esta integração, todas as mensagens em filas serão
            perdidas. Esta ação não pode ser desfeita, tenha certeza do que está
            fazendo!
          </DangerZone.GroupDescription>
        </div>

        <Button
          type="button"
          variant="destructive"
          className="max-w-fit"
          isLoading={isPerformAction}
          onClick={() => setDeleteMessengerModalIsOpen(true)}
        >
          Deletar
        </Button>
      </DangerZone.Group>

      <AlertDialog
        open={deleteMessengerModalIsOpen}
        onOpenChange={setDeleteMessengerModalIsOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Deletar integração</AlertDialogTitle>
            <AlertDialogDescription>
              Você deseja realmente deletar esta integração? Esta ação não
              poderá ser desfeita!
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteMessenger}>
              Deletar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={cleanQueuesModalIsOpen}
        onOpenChange={setCleanQueuesModalIsOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Limpar filas</AlertDialogTitle>
            <AlertDialogDescription>
              Você deseja realmente limpar todas as filas? Esta ação não poderá
              ser desfeita!
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleCleanQueues}>
              Limpar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </DangerZone.Root>
  );
}
