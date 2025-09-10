'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { SubmitHandler, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Form } from '@/components/ui/form';
import { FormInput } from '@/components/ui/form-input';
import { FormSwitch } from '@/components/ui/form-switch';
import { Separator } from '@/components/ui/separator';
import { apiErrorHandler } from '@/errors/apiErrorHandler';
import { IMessenger, useMessengers } from '@/hooks/useMessengers';

type IProps = {
  messenger: IMessenger;
};

type IFormValues = z.output<typeof formSchemaValidation>;

const formSchemaValidation = z.object({
  id: z.string().min(1, 'ID é obrigatório'),
  name: z.string().optional(),
  companyId: z.string().min(1, 'ID da empresa é obrigatório'),
  channelId: z.string().min(1, 'ID do canal é obrigatório'),
  externalId: z.string().min(1, 'ID externo é obrigatório'),
  externalToken: z.string().min(1, 'Token externo é obrigatório'),
  isActive: z.coerce.boolean(),
});

export function UpdateWapForm({ messenger: { wap, ...messenger } }: IProps) {
  const { updateMessenger } = useMessengers({
    id: messenger.id,
    isAdmin: true,
  });

  const form = useForm({
    resolver: zodResolver(formSchemaValidation),
    defaultValues: {
      id: messenger.id,
      name: messenger.name,
      companyId: messenger.companyId,
      channelId: messenger.channelId,
      externalId: wap?.id,
      externalToken: wap?.token,
      isActive: messenger.isActive,
    },
  });

  const handleSaveIntegration: SubmitHandler<IFormValues> = async values => {
    try {
      await updateMessenger.mutateAsync({
        id: messenger.id,
        name: values.name,
        isActive: values.isActive,
      });

      form.reset(values);

      toast.success('Integrações atualizada com sucesso');
    } catch (error) {
      const message = apiErrorHandler({
        errorCode: error.response?.data?.code,
        defaultErrorMessage: 'Erro ao atualizar integrações',
      });

      toast.error(message);
    }
  };

  return (
    <Card>
      <Form {...form}>
        <form
          className="space-y-4"
          onSubmit={form.handleSubmit(handleSaveIntegration)}
        >
          <div className="grid grid-cols-2 gap-4">
            <FormInput
              form={form}
              name="id"
              label="ID da integração"
              defaultValue={messenger.id}
              placeholder="ID da integração"
              readOnly
            />
            <FormInput
              form={form}
              name="name"
              label="Nome da integração"
              defaultValue={messenger.name}
              placeholder="Nome da integração"
            />
            <FormInput
              form={form}
              name="companyId"
              label="ID da empresa"
              defaultValue={messenger.companyId}
              placeholder="ID da empresa"
              readOnly
            />
            <FormInput
              form={form}
              name="channelId"
              label="Canal da integração"
              defaultValue={messenger.channelId}
              placeholder="Canal da integração"
              readOnly
            />
            <FormInput
              form={form}
              name="externalId"
              label="ID do WhatsApp"
              defaultValue={wap?.id}
              placeholder="ID do WhatsApp"
              readOnly
            />
            <FormInput
              form={form}
              name="externalToken"
              label="Token do WhatsApp"
              defaultValue={wap?.token}
              placeholder="Token do WhatsApp"
              readOnly
            />
          </div>

          <Separator />

          <FormSwitch
            form={form}
            name="isActive"
            label="Está ativada"
            defaultChecked={messenger.isActive}
          />

          <Button
            className="ml-auto block"
            type="submit"
            isLoading={form.formState.isSubmitting}
            disabled={!form.formState.isDirty}
          >
            Salvar
          </Button>
        </form>
      </Form>
    </Card>
  );
}
