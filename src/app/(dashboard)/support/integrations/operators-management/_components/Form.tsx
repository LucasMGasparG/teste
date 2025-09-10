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
import { useOperatorsManagement } from '@/hooks/useOperatorsManagement';
import { api } from '@/lib/api';

type ICompany = {
  id: string;
  name: string;
  token: string;
};

type IFormValues = z.output<typeof formSchemaValidation>;

const formSchemaValidation = z.object({
  companyToken: z.string().min(1, 'A empresa é obrigatória'),
  spreadsheetId: z.string().nonempty('O ID da planilha é obrigatório'),
  adminEmail: z
    .string()
    .nonempty('O e-mail é obrigatório')
    .email('Digite um e-mail válido'),
});

export function CreateOperatorsManagementForm() {
  const [companies, setCompanies] = useState<ICompany[]>([]);
  const router = useRouter();

  const form = useForm<IFormValues>({
    resolver: zodResolver(formSchemaValidation),
    defaultValues: {
      adminEmail: '',
      companyToken: '',
      spreadsheetId: '',
    },
  });

  const { createCompany } = useOperatorsManagement();

  const handleCreateOperatorsManagement: SubmitHandler<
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

      await createCompany.mutateAsync({
        companyId: company.id,
        companyToken: company.token,
        companyName: company.name,
        adminEmail: values.adminEmail,
        spreadSheetId: values.spreadsheetId,
      });

      router.push('/support/integrations/operators-management');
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
      <BaseForm onSubmit={form.handleSubmit(handleCreateOperatorsManagement)}>
        <FormCombobox
          form={form}
          name="companyToken"
          placeholder="Selecione uma empresa"
          label="Empresa"
          options={companies.map(({ token, name }) => ({
            label: name,
            value: token,
          }))}
        />

        <FormInput
          form={form}
          name="adminEmail"
          label="E-mail do administrador"
          placeholder="Informe o e-mail do administrador"
        />

        <FormInput
          form={form}
          name="spreadsheetId"
          label="ID da planilha"
          placeholder="Informe o ID da planilha"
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
