'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { z } from 'zod';

import { Loading } from '@/components/Loading';
import { AlertDestructive } from '@/components/ui/alert-destructive';
import { Button } from '@/components/ui/button';
import { apiErrorHandler } from '@/errors/apiErrorHandler';
import { IOperator } from '@/hooks/useOperators';
import { usePermissionsGroups } from '@/hooks/usePermissionsGroups';
import { api } from '@/lib/api';

import { UpdateOperatorForm } from './UpdateForm';

type ISchemaAction = Record<string, z.ZodBoolean>;
type IDefaultAction = Record<string, boolean>;

type IUpdateOperatorManagerProps = {
  id: string;
};

export function UpdateOperatorManager({ id }: IUpdateOperatorManagerProps) {
  const t = useTranslations('EditOperatorPage');
  const tApiErrorHandlerFile = useTranslations('ApiErrorHandlerFile');
  const [schemaActions, setSchemaActions] = useState<ISchemaAction>();
  const [defaultActions, setDefaultActions] = useState<IDefaultAction>();
  const [operator, setOperator] = useState<IOperator>();
  const [errorCode, setErrorCode] = useState<string>();
  const permissionsGroups = usePermissionsGroups();

  function getInitialData() {
    api
      .get(`/users/${id}`)
      .then(response => {
        setOperator(response.data);
      })
      .catch(error => {
        setErrorCode(error.response.data.code);

        const message = apiErrorHandler({
          errorCode: error.response.data.code,
          defaultErrorMessage: t('fetch-error-message'),
          t: tApiErrorHandlerFile,
        });

        toast.error(message);
      });
  }

  useEffect(() => {
    if (permissionsGroups.data && operator) {
      const schemaActs: ISchemaAction = {};
      const defaultActs: IDefaultAction = {};

      permissionsGroups.data.forEach(group => {
        group.permissions.forEach(permission => {
          schemaActs[permission.action] = z.coerce.boolean();

          operator.permissions?.forEach(perm => {
            if (perm.permissionId === permission.id) {
              defaultActs[permission.action] = true;
            }
          });
        });
      });

      setSchemaActions(schemaActs);
      setDefaultActions(defaultActs);
    }
  }, [permissionsGroups.data, operator]);

  useEffect(() => {
    getInitialData();
  }, []);

  async function retryErrorFetch() {
    if (permissionsGroups.error) {
      await permissionsGroups.refetch();
    } else if (errorCode) {
      getInitialData();
    } else {
      await permissionsGroups.refetch();
    }
  }

  if (errorCode || permissionsGroups.error) {
    return (
      <div className="flex w-full flex-col items-center gap-4">
        <AlertDestructive title={t('fetch-error-title')}>
          {t('fetch-error-message')}
          <br />
          Error code:{' '}
          {errorCode ?? permissionsGroups.error?.response?.data.code}
        </AlertDestructive>

        <Button onClick={retryErrorFetch} type="button">
          {t('retry-button')}
        </Button>
      </div>
    );
  }

  if (
    !permissionsGroups.data ||
    !operator ||
    !schemaActions ||
    !defaultActions
  ) {
    return <Loading heightFull />;
  }

  return (
    <UpdateOperatorForm
      operator={operator}
      schemaActions={schemaActions}
      defaultActions={defaultActions}
      permissionsGroups={permissionsGroups.data}
    />
  );
}
