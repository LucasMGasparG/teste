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
import { apiErrorHandler } from '@/errors/apiErrorHandler';
import { api } from '@/lib/api';
import { queryClient } from '@/lib/queryClient';

type ICompany = {
  id: string;
  name: string;
  token: string;
};

type IFormValues = z.output<typeof formSchemaValidation>;

const formSchemaValidation = z.object({
  companyId: z.string().min(1, 'Seleciona uma empresa'),
  name: z
    .string()
    .min(
      1,
      'Por favor, insira um nome facilitar a identificação desse dashboard',
    ),
  url: z
    .string()
    .url('Informe uma URL válida')
    .min(1, 'A URL do dashboard é obrigatória'),
});

export function CreateDashboardForm() {
  const [companies, setCompanies] = useState<ICompany[]>([]);
  const router = useRouter();

  const form = useForm<IFormValues>({
    resolver: zodResolver(formSchemaValidation),
    defaultValues: {
      companyId: '',
      name: '',
      url: '',
    },
  });

  const handleCreateDashboard: SubmitHandler<IFormValues> = async values => {
    try {
      await api.post('/external/dashboards', values);

      toast.success('Integração criada com sucesso');

      await queryClient.invalidateQueries(['dashboards']);

      router.push('/support/integrations/dashboards');
    } catch (error) {
      const message = apiErrorHandler({
        errorCode: error.response.data.code,
        defaultErrorMessage: 'Erro ao integrar o dashboard ao nosso painel',
      });

      toast.error(message);
    }
  };

  useEffect(() => {
    void api.get('/companies').then(response => {
      setCompanies(response.data);
    });
  }, []);

  return (
    <Form {...form}>
      <BaseForm onSubmit={form.handleSubmit(handleCreateDashboard)}>
        <FormCombobox
          form={form}
          name="companyId"
          label="Empresa"
          options={companies.map(company => ({
            label: company.name,
            value: company.id,
          }))}
          placeholder="Selecione uma empresa"
        />

        <FormInput
          form={form}
          name="name"
          label="Nome"
          placeholder="Digite um nome para o dashboard"
        />

        <FormInput
          form={form}
          name="url"
          label="URL"
          placeholder="Digite a URL do dashboard"
        />

        <Button
          isLoading={form.formState.isSubmitting}
          className="w-full"
          type="submit"
        >
          Criar
        </Button>
      </BaseForm>
    </Form>
  );
}
