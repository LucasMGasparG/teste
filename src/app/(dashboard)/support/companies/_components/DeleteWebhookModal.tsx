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
import { useWebhooks } from '@/hooks/useWebhooks';

type IDeleteCompanyWebhookModalProps = {
  isOpen: boolean;
  onClose: () => void;
  webhookId?: string;
  companyId: string;
};

export function DeleteCompanyWebhookModal({
  isOpen,
  onClose,
  webhookId,
  companyId,
}: IDeleteCompanyWebhookModalProps) {
  const { remove } = useWebhooks();

  async function handleDeleteWebhook() {
    if (!webhookId) {
      toast.error(
        'Erro ao deletar trigger, atualize a página e tente novamente',
      );

      return;
    }

    try {
      await remove.mutateAsync({ id: webhookId, companyId });

      toast.success('Webhook deletado com sucesso');

      onClose();
    } catch (error) {
      const message = apiErrorHandler({
        errorCode: error.response?.data?.code,
        defaultErrorMessage: 'Erro ao deletar webhook',
      });

      toast.error(message);
    }
  }

  return (
    <AlertDialog open={isOpen} onOpenChange={onClose}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Deletar webhook</AlertDialogTitle>
          <AlertDialogDescription>
            Você deseja realmente deletar este webhook?
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction onClick={handleDeleteWebhook}>
            Deletar
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
