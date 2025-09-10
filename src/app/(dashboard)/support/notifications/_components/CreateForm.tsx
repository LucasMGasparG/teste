'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, Trash } from 'lucide-react';
import { useEffect, useState } from 'react';
import { SubmitHandler, useForm, useFieldArray } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

import { BaseForm } from '@/app/(dashboard)/_components/base-form';
import { Loading } from '@/components/Loading';
import { Button } from '@/components/ui/button';
import { ButtonIcon } from '@/components/ui/button-icon';
import { Form } from '@/components/ui/form';
import { FormInput } from '@/components/ui/form-input';
import { FormMultiCombobox } from '@/components/ui/form-multi-combobox';
import { FormSelect } from '@/components/ui/form-select';
import { FormSwitch } from '@/components/ui/form-switch';
import { FormTextarea } from '@/components/ui/form-textarea';
import { apiErrorHandler } from '@/errors/apiErrorHandler';
import { api } from '@/lib/api';

type ICompany = {
  id: string;
  name: string;
  users: Array<{
    id: string;
  }>;
};

type IFormValues = z.output<typeof formSchemaValidation>;

const notificationsTypes = [
  {
    label: 'Sucesso',
    value: 'success',
  },
  {
    label: 'Informação',
    value: 'info',
  },
  {
    label: 'Atenção',
    value: 'warning',
  },
  {
    label: 'Erro',
    value: 'error',
  },
];

const formSchemaValidation = z
  .object({
    title: z.string().min(1, 'Título obrigatório'),
    content: z
      .string()
      .min(1, 'Descrição obrigatória')
      .max(255, 'Insira no máximo 255 caracteres'),
    links: z
      .array(
        z.object({
          label: z.string({ required_error: 'A label é obrigatória' }),
          href: z
            .string({ required_error: 'A URL é obrigatória' })
            .url('Informe uma URL válida'),
        }),
      )
      .optional(),
    type: z.string().min(1, 'Selecione o tipo da notificação'),
    companies: z
      .array(
        z.object({
          label: z.string(),
          value: z.string(),
        }),
      )
      .transform(values => values.map(value => value.value)),
    global: z.coerce.boolean().default(false),
    highlight: z.coerce.boolean().default(false),
  })
  .refine(values => values.global || values.companies.length > 0, {
    message:
      'Selecione pelo menos uma empresa ou marque a notificação como global',
    path: ['companies'],
  });

export function CreateNotificationsForm() {
  const [companies, setCompanies] = useState<ICompany[]>();

  const form = useForm<IFormValues>({
    resolver: zodResolver(formSchemaValidation as any),
    defaultValues: {
      companies: [],
      content: '',
      global: true,
      highlight: false,
      title: '',
      type: '',
    },
  });

  const { append, fields, remove } = useFieldArray({
    control: form.control,
    name: 'links' as never,
  });

  const globalNotification = form.watch('global');

  const handleCreateNotification: SubmitHandler<IFormValues> = async values => {
    try {
      const usersIds: string[] = [];

      companies?.forEach(company => {
        if (values.companies?.includes(company.id)) {
          usersIds.push(...company.users.map(user => user.id));
        }
      });

      await api.post('/notifications', {
        ...values,
        usersIds,
      });

      toast.success('Notificação criada com sucesso');

      form.reset();
    } catch (error) {
      const message = apiErrorHandler({
        errorCode: error.response?.data?.code,
        defaultErrorMessage: 'Erro ao criar notificação',
      });

      toast.error(message);
    }
  };

  useEffect(() => {
    void api
      .get('/companies', {
        params: {
          includeUsers: true,
        },
      })
      .then(response => {
        setCompanies(response.data);
      });
  }, []);

  if (!companies) {
    return <Loading heightFull />;
  }

  const options: Array<{ label: string; value: string }> = [];

  companies.forEach(company => {
    options.push({ label: company.name, value: company.id });
  });

  return (
    <Form {...form}>
      <BaseForm onSubmit={form.handleSubmit(handleCreateNotification)}>
        <FormInput
          form={form}
          name="title"
          label="Título"
          placeholder="Digite um título para a notificação"
        />

        <FormTextarea
          form={form}
          name="content"
          maxLength={255}
          label="Descrição"
          placeholder="Digite uma breve descrição para a notificação"
        />

        <div>
          <p className="text-secondary-foreground">Links</p>

          <hr className="bg-border h-px border-0" />
        </div>

        {fields.map((field, index) => (
          <div
            key={field.id}
            className="grid grid-cols-[250px_1fr_auto] items-end gap-2"
          >
            <FormInput
              form={form}
              name={`links.${index}.label`}
              label="Label"
              placeholder="Informe uma label para o link"
            />

            <FormInput
              form={form}
              name={`links.${index}.href`}
              label="URL"
              placeholder="Informe uma URL para o link"
            />

            <ButtonIcon
              aria-label="Remover campos"
              type="button"
              variant="destructive"
              onClick={() => remove(index)}
            >
              <Trash />
            </ButtonIcon>
          </div>
        ))}

        <ButtonIcon
          type="button"
          variant="secondary"
          className="w-full"
          aria-label="Adicionar campo"
          onClick={() => append('')}
        >
          <Plus />
        </ButtonIcon>

        <FormSelect
          form={form}
          name="type"
          placeholder="Selecione o tipo da notificação"
          options={notificationsTypes}
          label="Tipo"
        />

        <div className="flex gap-8">
          <FormSwitch form={form} name="global" label="Notificação global" />

          <FormSwitch form={form} name="highlight" label="Exibir em destaque" />
        </div>

        {!globalNotification && (
          <FormMultiCombobox
            form={form}
            name="companies"
            label="Empresas"
            placeholder="Selecione as empresas"
            options={options}
          />
        )}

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
