'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { SubmitHandler, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

import { BaseForm } from '@/app/(dashboard)/_components/base-form';
import { Button } from '@/components/ui/button';
import { Form } from '@/components/ui/form';
import { FormInput } from '@/components/ui/form-input';
import { apiErrorHandler } from '@/errors/apiErrorHandler';
import { api } from '@/lib/api';

type IOnValidateParams = {
  name: string;
  email: string;
  token: string;
};

type IValidateCompanyFormProps = {
  onValidate: (params: IOnValidateParams) => void;
};

type IFormValues = z.input<typeof formSchemaValidation>;

const formSchemaValidation = z.object({
  token: z.string().min(1, 'O token é obrigatório'),
});

export function ValidateCompanyForm({ onValidate }: IValidateCompanyFormProps) {
  const form = useForm<IFormValues>({
    resolver: zodResolver(formSchemaValidation),
    defaultValues: {
      token: '',
    },
  });

  const handleGetCompanyInfo: SubmitHandler<IFormValues> = async values => {
    try {
      const response = await api.get(`/companies/api-info/${values.token}`);

      const { company_name: name, admin_email: email } = response.data;

      onValidate({ name, email, ...values });

      toast.success('Token validado com sucesso');
    } catch (error) {
      const message = apiErrorHandler({
        errorCode: error.response?.data?.code,
        defaultErrorMessage: 'Erro ao validar token',
      });

      toast.error(message);
    }
  };

  return (
    <Form {...form}>
      <BaseForm onSubmit={form.handleSubmit(handleGetCompanyInfo)}>
        <FormInput
          form={form}
          name="token"
          label="Token"
          placeholder="Digite a token da empresa"
        />

        <Button
          className="w-full"
          isLoading={form.formState.isSubmitting}
          type="submit"
        >
          Validar
        </Button>
      </BaseForm>
    </Form>
  );
}
