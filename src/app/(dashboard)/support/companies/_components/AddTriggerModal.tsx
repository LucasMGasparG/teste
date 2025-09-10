import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Form } from '@/components/ui/form';
import { FormInput } from '@/components/ui/form-input';
import { FormMultiCombobox } from '@/components/ui/form-multi-combobox';
import { c2dWebhooksEvents } from '@/constants/c2dWebhooksEvents';
import { apiErrorHandler } from '@/errors/apiErrorHandler';
import { useTriggers } from '@/hooks/useTriggers';

type IAddCompanyTriggerProps = {
  companyId: string;
  isOpen: boolean;
  onClose: () => void;
};

type IFormValues = z.input<typeof formSchemaValidation>;

const formSchemaValidation = z.object({
  url: z.string().min(1, 'A URL é obrigatoria').url(),
  name: z.string().min(1, 'O nome é obrigatorio'),
  events: z
    .array(
      z.object({
        label: z.string(),
        value: z.string(),
      }),
    )
    .nonempty('Selecione pelo menos um evento'),
});

const options: Array<{ label: string; value: string }> = c2dWebhooksEvents.map(
  event => ({
    label: event,
    value: event,
  }),
);

export function AddCompanyTriggerModal({
  companyId,
  isOpen,
  onClose,
}: IAddCompanyTriggerProps) {
  const form = useForm<IFormValues>({
    resolver: zodResolver(formSchemaValidation),
    defaultValues: {
      name: '',
      url: '',
      events: [],
    },
  });

  const { create } = useTriggers();

  const handleCreateTrigger: SubmitHandler<IFormValues> = async values => {
    try {
      await create.mutateAsync({
        ...values,
        events: values.events.map(event => event.value),
        companyId,
      });

      toast.success('Trigger adicionada com sucesso');

      onClose();
    } catch (err) {
      const message = apiErrorHandler({
        errorCode: err.response?.data?.code,
        defaultErrorMessage: 'Erro ao adicionar trigger',
      });

      toast.error(message);
    }
  };

  useEffect(() => {
    if (!isOpen) {
      form.reset();
    }
  }, [isOpen]);

  return (
    <Dialog modal={false} open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Adicionar trigger</DialogTitle>
          <DialogDescription>
            Preencha os campos abaixo para criar sua trigger
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleCreateTrigger)}
            className="space-y-4"
          >
            <FormInput
              form={form}
              name="name"
              label="Nome"
              placeholder="Informe um nome para esta trigger"
            />

            <FormInput
              form={form}
              name="url"
              label="URL"
              placeholder="Digite uma URL válida"
            />

            <FormMultiCombobox
              form={form}
              name="events"
              label="Eventos"
              placeholder="Selecione os eventos"
              options={options}
            />

            <Button
              className="w-full"
              isLoading={form.formState.isSubmitting}
              type="submit"
            >
              Atualizar
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
