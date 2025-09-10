'use client';

import { Edit } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { FieldValues, SubmitHandler, useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { Loading } from '@/components/Loading';
import { AlertDestructive } from '@/components/ui/alert-destructive';
import { Button } from '@/components/ui/button';
import { ButtonIcon } from '@/components/ui/button-icon';
import { Card } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Form } from '@/components/ui/form';
import { FormSwitch } from '@/components/ui/form-switch';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { apiErrorHandler } from '@/errors/apiErrorHandler';
import { useAuth } from '@/hooks/useAuth';
import { useOperators } from '@/hooks/useOperators';
import { usePermissionsGroups } from '@/hooks/usePermissionsGroups';
import { api } from '@/lib/api';
import { queryClient } from '@/lib/queryClient';

type ITargetPermission = {
  id: string;
  groupName: string;
  name: string;
};

export function ManagePermissions() {
  const t = useTranslations('PermissionsPage');
  const tApiErrorHandlerFile = useTranslations('ApiErrorHandlerFile');
  const tDatabasePermissions = useTranslations('DatabasePermissions');
  const { user } = useAuth();
  const [modalIsOpen, setModalIsOpen] = useState(false);
  const [searchOperators, setSearchOperators] = useState('');
  const [targetPermission, setTargetPermission] = useState<ITargetPermission>();

  const showFormulaCertaPermissions =
    !!user?.company.formulaCertaIntegration || user?.company.isAdmin;

  const { data, isFetching, isLoading, error, refetch } =
    usePermissionsGroups();
  const { query } = useOperators({});

  const form = useForm();

  const { data: operatorsData, error: operatorsError } = query;

  function handleSelectAll(checked: boolean) {
    if (!operatorsData) {
      toast.error(t('error-select-all'));

      return;
    }

    if (checked) {
      Object.keys(form.getValues()).forEach(key => {
        form.setValue(key, true, {
          shouldDirty: true,
        });
      });
    } else {
      Object.keys(form.getValues()).forEach(key => {
        form.setValue(key, false, {
          shouldDirty: true,
        });
      });
    }
  }

  async function handleRefetch() {
    await queryClient.invalidateQueries(['operators']);
    await refetch();
  }

  const handleSavePermissions: SubmitHandler<FieldValues> = async values => {
    try {
      const formattedValues = Object.entries(form.formState.dirtyFields).reduce(
        (acc, [key, dirty]) => {
          if (dirty) {
            if (values[key]) {
              acc.addedUsers.push(key);
            } else {
              acc.removedUsers.push(key);
            }
          }

          return acc;
        },
        { addedUsers: [], removedUsers: [] } as {
          addedUsers: string[];
          removedUsers: string[];
        },
      );

      if (!targetPermission) {
        toast.error(t('error-assign-permissions-toast'));

        return;
      }

      await api.post('/permissions/assign-multiples-users', {
        id: targetPermission?.id,
        ...formattedValues,
      });

      toast.success(t('success-assign-permissions'));

      setModalIsOpen(false);
      await queryClient.invalidateQueries(['operators']);
      form.reset();
      await refetch();
    } catch (err) {
      const message = apiErrorHandler({
        errorCode: err.response?.data?.code,
        defaultErrorMessage: t('error-assign-permissions'),
        t: tApiErrorHandlerFile,
      });

      toast.error(message);
    }
  };

  useEffect(() => {
    setModalIsOpen(!!targetPermission);
  }, [targetPermission]);

  useEffect(() => {
    if (!modalIsOpen) {
      setTargetPermission(undefined);
      form.reset();
    }
  }, [modalIsOpen]);

  useEffect(() => {
    if (operatorsData && modalIsOpen) {
      const formValues = operatorsData.operators.reduce(
        (acc, operator) => {
          acc[operator.id] = !!operator.permissions.find(
            permission => permission.permissionId === targetPermission?.id,
          );

          return acc;
        },
        {} as Record<string, boolean>,
      );

      form.reset(formValues);
    }
  }, [operatorsData, modalIsOpen]);

  if (error || operatorsError) {
    return (
      <div className="flex w-full flex-col items-center gap-4">
        <AlertDestructive title={t('error-title')}>
          {t('error-fetch-info')}
          <br />
          Error code:{' '}
          {error?.response?.data.code || operatorsError?.response?.data.code}
        </AlertDestructive>

        <Button onClick={handleRefetch} type="button">
          {t('try-again')}
        </Button>
      </div>
    );
  }

  if (isLoading || query.isLoading) {
    return <Loading heightFull />;
  }

  const permissionsGroups = data;

  return (
    <div>
      <Button
        type="button"
        className="mb-4 ml-auto block w-fit"
        onClick={handleRefetch}
        isLoading={isFetching || query.isFetching}
      >
        {t('update')}
      </Button>

      <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-2">
        {permissionsGroups
          .filter(group => {
            if (group.key === 'formula_certa' && !showFormulaCertaPermissions) {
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
                  <div key={permission.id} className="flex items-center gap-2">
                    <p className="text-xs">
                      {tDatabasePermissions(
                        `${permission.action}_permission_action` as any,
                      )}
                    </p>

                    <ButtonIcon
                      aria-label={t('edit-permission')}
                      type="button"
                      className="h-6 w-6"
                      onClick={() =>
                        setTargetPermission({
                          ...permission,
                          groupName: group.name,
                        })
                      }
                    >
                      <Edit />
                    </ButtonIcon>
                  </div>
                ))}
              </div>
            </Card>
          ))}
      </div>

      <Dialog open={modalIsOpen} onOpenChange={setModalIsOpen}>
        <DialogContent>
          <Form {...form}>
            <form
              className="space-y-4"
              onSubmit={form.handleSubmit(handleSavePermissions)}
            >
              <DialogHeader>
                <DialogTitle>{`${t('assign-permissions')} - ${targetPermission?.name} ${
                  targetPermission?.groupName
                }`}</DialogTitle>
              </DialogHeader>

              <Input
                name="searchOperators"
                onChange={event => setSearchOperators(event.target.value)}
                value={searchOperators}
                placeholder={t('search-placeholder')}
              />

              <div className="flex gap-2">
                <Switch
                  onCheckedChange={handleSelectAll}
                  id="selectAll"
                  checked={Object.values(form.getValues()).every(
                    value => value,
                  )}
                />

                <Label htmlFor="selectAll">{t('assign-all')}</Label>
              </div>

              <hr className="mt-2" />

              <div className="mt-8 grid max-h-[400px] grid-cols-2 gap-2 overflow-y-auto">
                {operatorsData?.operators
                  .filter(operator => {
                    if (operator.id === user?.id || operator.isOwner) {
                      return false;
                    }

                    const name =
                      `${operator.firstName} ${operator.lastName}`.toLowerCase();

                    return (
                      name.includes(searchOperators.toLowerCase()) ||
                      operator.email.includes(searchOperators.toLowerCase())
                    );
                  })
                  .map(operator => (
                    <FormSwitch
                      key={operator.email}
                      form={form}
                      name={operator.id}
                      label={`${operator.firstName} ${operator.lastName} - ${operator.email}`}
                    />
                  ))}
              </div>

              <DialogFooter>
                <Button
                  disabled={!form.formState.isDirty}
                  isLoading={form.formState.isSubmitting}
                  className="w-full"
                  type="submit"
                >
                  {t('save-permissions-submit')}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
