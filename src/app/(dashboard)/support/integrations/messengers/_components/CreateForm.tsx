'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

import { BaseForm } from '@/app/(dashboard)/_components/base-form';
import { Button } from '@/components/ui/button';
import { Form } from '@/components/ui/form';
import { FormCombobox } from '@/components/ui/form-combobox';
import { FormInput } from '@/components/ui/form-input';
import { FormSelect } from '@/components/ui/form-select';
import { apiErrorHandler } from '@/errors/apiErrorHandler';
import { IMessengerType, useMessengers } from '@/hooks/useMessengers';
import { api } from '@/lib/api';

type ICompany = {
  id: string;
  name: string;
  token: string;
  allowFlows: boolean;
};

type IChannel = {
  id: string;
  name: string;
};

type IFormValues = z.output<typeof formSchemaValidation>;

const types = Object.values(IMessengerType) as unknown as readonly [
  IMessengerType,
  ...IMessengerType[],
];

const formSchemaValidation = z.object({
  name: z.string().min(1, 'O nome é obrigatório'),
  type: z.enum(types, { message: 'Selecione um mensageiro' }),
  companyId: z.string().min(1, 'Seleciona uma empresa'),
  channelId: z
    .number()
    .min(1, 'Seleciona um canal')
    .transform(value => String(value)),
});

const messengersLabel = {
  wab: 'WhatsApp Business',
  wap: 'WhatsApp Multi Device',
  instagram: 'Instagram',
};

export function CreateIntegrationForm() {
  const router = useRouter();

  const [companies, setCompanies] = useState<ICompany[]>([]);
  const [channels, setChannels] = useState<IChannel[]>([]);
  const [fetchingChannels, setFetchingChannels] = useState<boolean>();

  const { createMessenger } = useMessengers();

  const form = useForm<IFormValues>({
    resolver: zodResolver(formSchemaValidation as any),
    defaultValues: {
      channelId: '',
      companyId: '',
      name: '',
      type: '' as IMessengerType,
    },
  });

  const companyIdField = form.watch('companyId');

  const handleCreateIntegration: SubmitHandler<IFormValues> = async values => {
    try {
      const company = companies.find(
        element => element.id === values.companyId,
      );

      if (!company) {
        toast.error(
          'Parece que houve um erro com a empresa selecionada, atualize a página e tente novamente',
        );

        return;
      }

      const integration = await createMessenger.mutateAsync({
        ...values,
        companyToken: company.token,
      });

      router.push(
        `/support/integrations/messengers/${integration.type}/${integration.id}`,
      );

      toast.success('Integração criada com sucesso');
    } catch (error) {
      if (error.response?.status === 403) {
        toast.error('Você não possui permissão para realizar esta ação');
      } else {
        const message = apiErrorHandler({
          errorCode: error.response?.data?.code,
          defaultErrorMessage: 'Erro ao criar integração',
        });

        toast.error(message);
      }
    }
  };

  async function handleSelectCompany(companyId: string) {
    if (!companyId) {
      return;
    }

    try {
      setFetchingChannels(true);

      const response = await api.get(
        `/external/chat2desk/channels/${companyId}`,
      );

      setFetchingChannels(false);

      setChannels(response.data);
    } catch (error) {
      const message = apiErrorHandler({
        errorCode: error.response.data.code,
        defaultErrorMessage: 'Erro ao buscar canais para esta empresa',
      });

      toast.error(message);
    }
  }

  useEffect(() => {
    if (typeof companyIdField === 'string') {
      void handleSelectCompany(companyIdField);
    }
  }, [companyIdField]);

  useEffect(() => {
    void api.get('/companies').then(response => {
      setCompanies(response.data);
    });
  }, []);

  return (
    <Form {...form}>
      <BaseForm onSubmit={form.handleSubmit(handleCreateIntegration)}>
        <FormSelect
          form={form}
          name="type"
          options={types.map(type => ({
            label: messengersLabel[type],
            value: type,
          }))}
          placeholder="Selecione um mensageiro"
          label="Mensageiro"
        />

        <FormInput
          form={form}
          name="name"
          label="Nome"
          placeholder="Digite o nome da integração"
        />

        <FormCombobox
          form={form}
          name="companyId"
          options={companies.map(company => ({
            label: company.name,
            value: company.id,
          }))}
          placeholder="Selecione uma empresa"
          label="Empresa"
        />

        <FormCombobox
          form={form}
          name="channelId"
          options={channels.map(channel => ({
            label: channel.name,
            value: channel.id,
          }))}
          placeholder={
            fetchingChannels ? 'Buscando canais...' : 'Selecione um canal'
          }
          label="Canal"
        />

        <Button
          className="w-full"
          isLoading={form.formState.isSubmitting}
          type="submit"
        >
          Criar
        </Button>
      </BaseForm>
    </Form>
  );
}
