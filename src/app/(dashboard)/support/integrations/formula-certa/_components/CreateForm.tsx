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
  franchiseeId: z
    .string()
    .min(1, 'O ID do franqueado é obrigatório')
    .transform(value => value.toLowerCase()),
});

export function CreateFormulaCertaForm() {
  const router = useRouter();
  const [companies, setCompanies] = useState<ICompany[]>([]);

  const form = useForm<IFormValues>({
    resolver: zodResolver(formSchemaValidation),
    defaultValues: {
      companyId: '',
      franchiseeId: '',
    },
  });

  const handleCreateFormulaCerta: SubmitHandler<IFormValues> = async values => {
    try {
      await api.post('/external/formula-certa/create', values);

      toast.success('Integração criada com sucesso');

      await queryClient.invalidateQueries(['formula_certa']);

      router.push('/support/integrations/formula-certa');
    } catch (error) {
      const message = apiErrorHandler({
        errorCode: error.response.data.code,
        defaultErrorMessage: 'Erro ao criar integração com a Pharmapele',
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
      <BaseForm onSubmit={form.handleSubmit(handleCreateFormulaCerta)}>
        <FormCombobox
          form={form}
          name="companyId"
          placeholder="Selecione uma empresa"
          options={companies.map(company => ({
            label: company.name,
            value: company.id,
          }))}
          label="Empresa"
        />

        <FormInput
          form={form}
          name="franchiseeId"
          label="ID do Franqueado"
          placeholder="Digite o ID do franqueado"
        />

        <Button
          className="w-full"
          type="submit"
          isLoading={form.formState.isSubmitting}
        >
          Criar
        </Button>
      </BaseForm>
    </Form>
  );
}
