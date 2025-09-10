'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { SubmitHandler, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

import { BaseForm } from '@/app/(dashboard)/_components/base-form';
import { Button } from '@/components/ui/button';
import { Form } from '@/components/ui/form';
import { FormInput } from '@/components/ui/form-input';
import { apiErrorHandler } from '@/errors/apiErrorHandler';
import { useCompanies } from '@/hooks/useCompanies';

type IFormValues = z.input<typeof formSchemaValidation>;

type ICompany = {
  name: string;
  token: string;
  email: string;
};

type IImportCompanyFormProps = {
  company: ICompany;
};

const formSchemaValidation = z.object({
  name: z.string().min(1, 'O nome da é obrigatório'),
  email: z
    .string()
    .min(1, 'O e-mail é obrigatório')
    .email('Insira um e-mail -valido'),
  token: z.string().min(1, 'O token é obrigatório'),
});

export function ImportCompanyForm({ company }: IImportCompanyFormProps) {
  const router = useRouter();

  const { create } = useCompanies();

  const form = useForm<IFormValues>({
    resolver: zodResolver(formSchemaValidation),
    defaultValues: company,
  });

  const handleGetCompanyInfo: SubmitHandler<IFormValues> = async values => {
    try {
      await create.mutateAsync(values);

      toast.success('Empresa importada com sucesso');

      router.push('/support/companies');
    } catch (error) {
      const message = apiErrorHandler({
        errorCode: error.response?.data?.code,
        defaultErrorMessage: 'Erro ao importar empresa',
      });

      toast.error(message);
    }
  };

  return (
    <Form {...form}>
      <BaseForm onSubmit={form.handleSubmit(handleGetCompanyInfo)}>
        <FormInput
          form={form}
          name="name"
          label="Nome"
          placeholder="Digite o nome da empresa"
        />

        <FormInput
          form={form}
          name="email"
          label="E-mail"
          placeholder="Digite o e-mail da empresa"
        />

        <FormInput
          form={form}
          name="token"
          label="Token"
          placeholder="Digite a token da empresa"
          readOnly
        />

        <Button
          className="w-full"
          isLoading={form.formState.isSubmitting}
          type="submit"
        >
          Importar
        </Button>
      </BaseForm>
    </Form>
  );
}
