'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { SubmitHandler, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

import { BaseForm } from '@/app/(dashboard)/_components/base-form';
import { Loading } from '@/components/Loading';
import { AlertDestructive } from '@/components/ui/alert-destructive';
import { AlertInfo } from '@/components/ui/alert-info';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Form } from '@/components/ui/form';
import { FormInput } from '@/components/ui/form-input';
import { FormSelect } from '@/components/ui/form-select';
import { FormSwitch } from '@/components/ui/form-switch';
import { apiErrorHandler } from '@/errors/apiErrorHandler';
import { useAuth } from '@/hooks/useAuth';
import { useOperators } from '@/hooks/useOperators';
import { usePermissionsGroups } from '@/hooks/usePermissionsGroups';

type IFormValues = {
  firstName: string;
  lastName: string;
  email: string;
  c2dRole: string;
  phone?: string;
  newChatsAvailable: boolean;
  password: string;
  confirmPassword: string;
  permissions: any;
};

export function CreateOperatorForm() {
  const router = useRouter();
  const { user } = useAuth();
  const t = useTranslations('CreateOperatorPage');
  const tApiErrorHandlerFile = useTranslations('ApiErrorHandlerFile');
  const tDatabasePermissions = useTranslations('DatabasePermissions');

  const formSchemaValidation = z
    .object({
      firstName: z.string().min(1, t('first-name-required')),
      lastName: z.string().min(1, t('last-name-required')),
      email: z.string().email(t('email-invalid')).min(1, t('email-required')),
      c2dRole: z.string().min(1, t('c2d-role-required')),
      phone: z.string().optional(),
      newChatsAvailable: z.coerce.boolean(),
      password: z
        .string()
        .min(1, t('password-required'))
        .regex(
          /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[$*&@#!^_.-])[0-9a-zA-Z$*&@#!^_.-].{8,}$/,
          t('password-regex'),
        ),
      confirmPassword: z.string().min(1, t('confirm-password-required')),
      permissions: z.any(),
    })
    .refine(schema => schema.password === schema.confirmPassword, {
      message: t('password-mismatch'),
      path: ['confirmPassword'],
    });

  const showFormulaCertaPermissions =
    !!user?.company.formulaCertaIntegration || user?.company.isAdmin;
  const {
    data: permissionsGroups,
    isLoading,
    error: err,
    refetch,
  } = usePermissionsGroups();
  const { create } = useOperators();

  const form = useForm<IFormValues>({
    resolver: zodResolver(formSchemaValidation as any, {}, { raw: true }),
    defaultValues: {
      c2dRole: '',
      confirmPassword: '',
      email: '',
      firstName: '',
      lastName: '',
      newChatsAvailable: false,
      password: '',
      permissions: [],
      phone: '',
    },
  });

  const handleCreateOperator: SubmitHandler<IFormValues> = async values => {
    try {
      const permissions = Object.entries(values.permissions).reduce(
        (acc, [key, value]) => {
          if (value) {
            acc.push(key);
          }

          return acc;
        },
        [] as string[],
      );

      await create.mutateAsync({ ...values, permissions });

      toast.success(t('success-create-operator'));

      router.push('/manage/operators');
    } catch (error) {
      const message = apiErrorHandler({
        errorCode: error.response?.data?.code,
        defaultErrorMessage: t('error-create-operator'),
        t: tApiErrorHandlerFile,
      });

      toast.error(message);
    }
  };

  if (err) {
    return (
      <div className="flex w-full flex-col items-center gap-4">
        <AlertDestructive title={t('error-title')}>
          {t('error-fetch')}
          <br />
          Error code: {err?.response?.data.code}
        </AlertDestructive>

        <Button onClick={() => refetch()} type="button">
          {t('button-retry')}
        </Button>
      </div>
    );
  }

  if (isLoading) {
    return <Loading heightFull />;
  }

  return (
    <Form {...form}>
      <BaseForm
        className="max-w-full"
        onSubmit={form.handleSubmit(handleCreateOperator)}
      >
        <div className="grid grid-cols-2 gap-4">
          <FormInput
            className="w-full"
            form={form}
            name="firstName"
            label={t('input-first-name-label')}
            placeholder={t('input-first-name-placeholder')}
          />

          <FormInput
            form={form}
            name="lastName"
            label={t('input-last-name-label')}
            placeholder={t('input-last-name-placeholder')}
          />

          <FormInput
            form={form}
            name="email"
            label={t('input-email-label')}
            placeholder={t('input-email-placeholder')}
          />

          <FormInput
            form={form}
            name="phone"
            label={t('input-phone-label')}
            placeholder={t('input-phone-placeholder')}
          />

          <FormSelect
            form={form}
            name="c2dRole"
            placeholder={t('select-c2d-role-placeholder')}
            label={t('select-c2d-role-label')}
            options={[
              {
                label: t('select-c2d-role-option-operator'),
                value: 'operator',
              },
              {
                label: t('select-c2d-role-option-supervisor'),
                value: 'supervisor',
              },
            ]}
          />

          <FormInput
            form={form}
            name="password"
            label={t('input-password-label')}
            type="password"
            placeholder={t('input-password-placeholder')}
          />

          <FormInput
            form={form}
            name="confirmPassword"
            label={t('input-confirm-password-label')}
            type="password"
            placeholder={t('input-confirm-password-placeholder')}
          />
        </div>

        <FormSwitch
          form={form}
          name="newChatsAvailable"
          label={t('switch-new-chats-available')}
          defaultChecked
        />

        <AlertInfo title={t('alert-info-title')}>
          {t('alert-info-description')}
        </AlertInfo>

        <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-2">
          {permissionsGroups
            .filter(group => {
              if (
                group.key === 'formula_certa' &&
                !showFormulaCertaPermissions
              ) {
                return false;
              }

              return true;
            })
            .map(group => (
              <Card key={group.key}>
                <h1 className="text-secondary-foreground text-xl font-medium">
                  {tDatabasePermissions(`${group.key}_permission_group` as any)}
                </h1>

                <hr className="mt-1 mb-4" />

                <div className="grid w-full grid-cols-2 gap-4">
                  {group.permissions.map(permission => (
                    <FormSwitch
                      key={permission.action}
                      form={form}
                      name={`permissions.${permission.id}`}
                      label={tDatabasePermissions(
                        `${permission.action}_permission_action` as any,
                      )}
                    />
                  ))}
                </div>
              </Card>
            ))}
        </div>

        <Button
          className="w-full"
          isLoading={form.formState.isSubmitting}
          type="submit"
        >
          {t('button-submit')}
        </Button>
      </BaseForm>
    </Form>
  );
}
