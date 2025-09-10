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
import { ICompany } from '@/hooks/useCompanies';
import { api } from '@/lib/api';

type ICompanyInfoSectionProps = {
  company: ICompany;
};

type IFormValues = z.output<typeof formSchemaValidation>;

const formSchemaValidation = z.object({
  name: z.string().min(1, 'O nome é obrigatório'),
  email: z
    .string()
    .min(1, 'O e-mail é obrigatório')
    .email('Insira um e-mail válido'),
});

export function CompanyInfoSection({ company }: ICompanyInfoSectionProps) {
  const form = useForm<IFormValues>({
    resolver: zodResolver(formSchemaValidation),
    defaultValues: company,
  });

  const handleUpdateCompany: SubmitHandler<IFormValues> = async values => {
    try {
      const dirtyValues = {} as IFormValues;

      Object.entries(form.formState.dirtyFields).forEach(([key, dirty]) => {
        if (dirty) {
          Object.assign(dirtyValues, {
            ...dirtyValues,
            [key]: values[key as keyof IFormValues],
          });
        }
      });

      await api.put(`/companies/${company.id}`, dirtyValues);

      form.reset(values);

      toast.success('Dados da empresa atualizado com sucesso');
    } catch (error) {
      const message = apiErrorHandler({
        errorCode: error.response?.data?.code,
        defaultErrorMessage: 'Erro ao atualizar os dados da empresa',
      });

      toast.error(message);
    }
  };

  return (
    <Form {...form}>
      <BaseForm
        className="max-w-full"
        onSubmit={form.handleSubmit(handleUpdateCompany)}
      >
        <h1 className="text-secondary-foreground text-xl font-medium">
          Informações gerais
        </h1>

        <hr className="border-border mt mb-4" />

        <div className="grid w-full grid-cols-2 gap-4">
          <FormInput
            form={form}
            name="name"
            label="Nome"
            placeholder="Digite o nome da empresa"
          />

          <FormInput
            form={form}
            name="email"
            type="email"
            label="E-mail do administrador"
            placeholder="Digite o e-mail do administrador da empresa"
          />
        </div>

        <Button
          disabled={!form.formState.isDirty}
          isLoading={form.formState.isSubmitting}
          className="ml-auto block"
          type="submit"
        >
          Salvar
        </Button>
      </BaseForm>
    </Form>
  );
}
