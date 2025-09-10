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
import { apiErrorHandler } from '@/errors/apiErrorHandler';
import { useTriggers } from '@/hooks/useTriggers';

type IDeleteCompanyTriggerModalProps = {
  isOpen: boolean;
  onClose: () => void;
  triggerId?: string;
};

export function DeleteCompanyTriggerModal({
  isOpen,
  onClose,
  triggerId,
}: IDeleteCompanyTriggerModalProps) {
  const { remove } = useTriggers();

  async function handleDeleteTrigger() {
    if (!triggerId) {
      toast.error(
        'Erro ao deletar trigger, atualize a página e tente novamente',
      );

      return;
    }

    try {
      await remove.mutateAsync(triggerId);

      toast.success('Trigger deletada com sucesso');

      onClose();
    } catch (error) {
      const message = apiErrorHandler({
        errorCode: error.response?.data?.code,
        defaultErrorMessage: 'Erro ao deletar trigger',
      });

      toast.error(message);
    }
  }

  return (
    <AlertDialog open={isOpen} onOpenChange={onClose}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Deletar trigger</AlertDialogTitle>
          <AlertDialogDescription>
            Você deseja realmente deletar esta trigger?
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction onClick={handleDeleteTrigger}>
            Deletar
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
