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
import { apiErrorHandler } from '@/errors/apiErrorHandler';
import { api } from '@/lib/api';
import { cmApi } from '@/lib/cmApi';
import { queryClient } from '@/lib/queryClient';

type ICompany = {
  id: string;
  name: string;
  token: string;
};

type IFormValues = z.output<typeof formSchemaValidation>;

const formSchemaValidation = z.object({
  companyToken: z.string().min(1, 'Seleciona uma empresa'),
});

export function CreateConversationMetricsForm() {
  const [companies, setCompanies] = useState<ICompany[]>([]);
  const router = useRouter();
  const form = useForm<IFormValues>({
    resolver: zodResolver(formSchemaValidation),
    defaultValues: {
      companyToken: '',
    },
  });

  const handleCreateConversationMetrics: SubmitHandler<
    IFormValues
  > = async values => {
    try {
      const company = companies.find(
        data => data.token === values.companyToken,
      );

      if (!company) {
        toast.error(
          'Erro ao integrar esta empresa, por favor atualize a página e tente novamente',
        );

        return;
      }

      await cmApi.post('/companies/create', {
        ...values,
        panelCompanyId: company.id,
      });

      await queryClient.invalidateQueries(['conversation-metrics']);

      toast.success('Empresa integrada com sucesso');

      router.push('/support/integrations/conversation-metrics');
    } catch (error) {
      const message = apiErrorHandler({
        errorCode: error.response?.data?.code,
        defaultErrorMessage: 'Erro ao integrar esta empresa',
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
      <BaseForm onSubmit={form.handleSubmit(handleCreateConversationMetrics)}>
        <FormCombobox
          form={form}
          name="companyToken"
          options={companies.map(company => ({
            label: company.name,
            value: company.token,
          }))}
          placeholder="Selecione uma empresa"
          label="Empresa"
        />

        <Button type="submit" isLoading={form.formState.isSubmitting}>
          Criar
        </Button>
      </BaseForm>
    </Form>
  );
}
