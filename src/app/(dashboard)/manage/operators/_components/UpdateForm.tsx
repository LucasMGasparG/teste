'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { FieldValues, SubmitHandler, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

import { BaseForm } from '@/app/(dashboard)/_components/base-form';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Form } from '@/components/ui/form';
import { FormInput } from '@/components/ui/form-input';
import { FormSwitch } from '@/components/ui/form-switch';
import { Separator } from '@/components/ui/separator';
import { apiErrorHandler } from '@/errors/apiErrorHandler';
import { useAuth } from '@/hooks/useAuth';
import { IOperator, useOperators } from '@/hooks/useOperators';
import { IPermissionGroup } from '@/hooks/usePermissionsGroups';

type IUpdateOperatorFormProps = {
  operator: IOperator;
  permissionsGroups: IPermissionGroup[];
  schemaActions: Record<string, z.ZodBoolean>;
  defaultActions: Record<string, boolean>;
};

type IFormValues = {
  firstName: string;
  lastName: string;
  email: string;
};

export function UpdateOperatorForm({
  operator,
  defaultActions,
  permissionsGroups,
  schemaActions,
}: IUpdateOperatorFormProps) {
  const t = useTranslations('EditOperatorPage');
  const tApiErrorHandlerFile = useTranslations('ApiErrorHandlerFile');
  const tDatabasePermissions = useTranslations('DatabasePermissions');
  const router = useRouter();
  const { user } = useAuth();

  const formSchemaValidation = z.object({
    firstName: z.string().min(1, t('first-name-required')),
    lastName: z.string().min(1, t('last-name-required')),
    email: z.string().email(t('email-invalid')).min(1, t('email-required')),
  });

  const showFormulaCertaPermissions =
    !!user?.company.formulaCertaIntegration || user?.company.isAdmin;

  const [modalIsOpen, setModalIsOpen] = useState(false);

  const { update, remove, updatePermissions } = useOperators({
    id: operator.id,
  });

  const permissionsSchema = z.object(schemaActions);

  const permissionsForm = useForm({
    resolver: zodResolver(permissionsSchema),
    defaultValues: defaultActions,
  });

  const form = useForm<IFormValues>({
    resolver: zodResolver(formSchemaValidation),
    defaultValues: operator,
  });

  const handleUpdateOperator: SubmitHandler<IFormValues> = async values => {
    try {
      await update.mutateAsync({ id: operator.id, data: values });

      toast.success(t('update-success'));

      form.reset(values);
    } catch (error) {
      const message = apiErrorHandler({
        errorCode: error.response.data.code,
        defaultErrorMessage: t('update-error'),
        t: tApiErrorHandlerFile,
      });

      toast.error(message);
    }
  };

  const handleUpdatePermissions: SubmitHandler<FieldValues> = async values => {
    try {
      const dirtyValues = {} as FieldValues;

      Object.entries(permissionsForm.formState.dirtyFields).forEach(
        ([key, value]) => {
          if (value) {
            Object.assign(dirtyValues, {
              [key]: values[key],
            });
          }
        },
      );
      const addedPermissions: string[] = [];
      const deletedPermissions: string[] = [];

      permissionsGroups?.forEach(group => {
        group.permissions.forEach(permission => {
          Object.entries(dirtyValues).forEach(([act, granted]) => {
            if (act === permission.action) {
              if (granted) {
                addedPermissions.push(permission.id);
              } else {
                deletedPermissions.push(permission.id);
              }
            }
          });
        });
      });

      await updatePermissions.mutateAsync({
        id: operator.id,
        data: {
          addedPermissions,
          deletedPermissions,
        },
      });

      permissionsForm.reset(values);

      toast.success(t('permissions-update-success'));
    } catch (error) {
      const message = apiErrorHandler({
        errorCode: error.response.data.code,
        defaultErrorMessage: t('permissions-update-error'),
        t: tApiErrorHandlerFile,
      });

      toast.error(message);
    }
  };

  function handleAskToDeleteOperator() {
    setModalIsOpen(true);
  }

  async function handleConfirmToDeleteOperator() {
    try {
      await remove.mutateAsync(operator.id);

      toast.success(t('delete-success'));

      router.push('/manage/operators');
    } catch (error) {
      const message = apiErrorHandler({
        errorCode: error.response.data.code,
        defaultErrorMessage: t('delete-error'),
        t: tApiErrorHandlerFile,
      });

      toast.error(message);
    }
  }

  useEffect(() => {
    if (operator) {
      form.reset(operator);
    }
  }, [operator]);

  return (
    <>
      <div className="grid grid-cols-[300px_1fr] gap-4">
        <Card className="flex flex-col items-center justify-center">
          {operator.image ? (
            <>
              <Image
                src={operator.image}
                alt={`${operator.firstName} ${operator.lastName}`}
                blurDataURL="/assets/logo-sm.png"
                placeholder="blur"
                width={112}
                height={112}
                className="border-border bg-secondary h-28 w-28 rounded-full border-2 object-cover"
                unoptimized
              />

              <p className="text-secondary-foreground font-medium">{`${operator.firstName} ${operator.lastName}`}</p>
            </>
          ) : (
            <>
              <div className="bg-secondary flex h-28 w-28 items-center justify-center rounded-full">
                <p className="text-xl font-medium">
                  {operator.firstName.charAt(0) + operator.lastName.charAt(0)}
                </p>
              </div>

              <p className="text-secondary-foreground font-medium">{`${operator.firstName} ${operator.lastName}`}</p>
            </>
          )}
        </Card>

        <Form {...form}>
          <BaseForm
            className="max-w-full"
            onSubmit={form.handleSubmit(handleUpdateOperator)}
          >
            <div className="grid grid-cols-2 gap-4">
              <FormInput
                form={form}
                name="firstName"
                label={t('first-name')}
                placeholder={t('first-name-placeholder')}
              />
              <FormInput
                form={form}
                name="lastName"
                label={t('last-name')}
                placeholder={t('last-name-placeholder')}
              />
            </div>

            <FormInput
              form={form}
              name="email"
              label={t('email')}
              placeholder={t('email-placeholder')}
            />

            <Button
              className="w-full"
              isLoading={form.formState.isSubmitting}
              disabled={!form.formState.isDirty}
              type="submit"
            >
              {t('update-button')}
            </Button>
          </BaseForm>
        </Form>
      </div>

      <Form {...permissionsForm}>
        <BaseForm
          className="mt-4 max-w-full"
          onSubmit={permissionsForm.handleSubmit(handleUpdatePermissions)}
        >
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
                <div key={group.key} className="bg-card rounded-lg border p-4">
                  <h1 className="text-secondary-foreground text-xl font-medium">
                    {tDatabasePermissions(
                      `${group.key}_permission_group` as any,
                    )}
                  </h1>

                  <hr className="mt-1 mb-4" />

                  <div className="grid w-full grid-cols-2 gap-4">
                    {group.permissions.map(permission => (
                      <FormSwitch
                        key={permission.action}
                        form={permissionsForm}
                        name={permission.action}
                        label={tDatabasePermissions(
                          `${permission.action}_permission_action` as any,
                        )}
                      />
                    ))}
                  </div>
                </div>
              ))}
          </div>

          <Button
            className="w-full"
            isLoading={permissionsForm.formState.isSubmitting}
            disabled={!permissionsForm.formState.isDirty}
            type="submit"
          >
            {t('update-permissions-button')}
          </Button>
        </BaseForm>
      </Form>

      <Card className="border-destructive/40 mt-4">
        <h1 className="text-destructive text-2xl font-medium">
          {t('danger-zone-title')}
        </h1>

        <Separator />

        <div className="flex items-center justify-between">
          <div>
            <strong className="font-semibold">
              {t('delete-operator-title')}
            </strong>
            <p className="max-w-xl text-sm">
              {t('delete-operator-description')}
            </p>
          </div>

          <Button
            onClick={handleAskToDeleteOperator}
            type="button"
            variant="destructive"
          >
            {t('delete-button')}
          </Button>
        </div>

        <AlertDialog open={modalIsOpen} onOpenChange={setModalIsOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{t('confirm-delete-title')}</AlertDialogTitle>
              <AlertDialogDescription>
                {t('confirm-delete-description')}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancelar</AlertDialogCancel>
              <AlertDialogAction onClick={handleConfirmToDeleteOperator}>
                {t('delete-button')}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </Card>
    </>
  );
}
