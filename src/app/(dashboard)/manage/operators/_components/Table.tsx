'use client';

import { Edit } from 'lucide-react';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import { useDebouncedCallback } from 'use-debounce';

import { Pagination } from '@/components/common/Pagination';
import { Loading } from '@/components/Loading';
import { AlertDestructive } from '@/components/ui/alert-destructive';
import { AlertInfo } from '@/components/ui/alert-info';
import { AlertWarning } from '@/components/ui/alert-warning';
import { Button } from '@/components/ui/button';
import { ButtonIcon } from '@/components/ui/button-icon';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { apiErrorHandler } from '@/errors/apiErrorHandler';
import { useAuth } from '@/hooks/useAuth';
import { useOperators } from '@/hooks/useOperators';
import { api } from '@/lib/api';

const registersPerPage = 10;

export function OperatorsTable() {
  const t = useTranslations('OperatorsPage');
  const tApiErrorHandlerFile = useTranslations('ApiErrorHandlerFile');
  const { user } = useAuth();
  const [syncUsers, setSyncUsers] = useState(false);
  const [search, setSearch] = useState<string>();
  const searchParams = useSearchParams();

  const page = Number(searchParams.get('page')) || 1;

  const {
    query: { data, isLoading, isFetching, refetch, isStale, error },
  } = useOperators({
    page,
    take: registersPerPage,
    search,
  });

  const searchDebounce = useDebouncedCallback(
    (value: string) => setSearch(value),
    1000,
  );

  async function handleSynchronizeUsers() {
    try {
      setSyncUsers(true);

      const response = await api.post('/users/fetch-from-chat2desk');

      const { createdCount, deletedCount } = response.data;

      toast.success(t('sync-success-created', { count: createdCount }));
      toast.success(t('sync-success-deleted', { count: deletedCount }));

      await refetch();
    } catch (err) {
      const message = apiErrorHandler({
        errorCode: err.response?.data?.code,
        defaultErrorMessage: t('sync-error-default'),
        t: tApiErrorHandlerFile,
      });

      toast.error(message);
    } finally {
      setSyncUsers(false);
    }
  }

  if (error) {
    return (
      <div className="flex flex-col items-center gap-4">
        <AlertDestructive title={t('error-title')}>
          {t('error-fetch')}
          <br />
          Error code: {error.response?.data.code}
        </AlertDestructive>

        <Button onClick={() => refetch()} type="button">
          {t('button-retry')}
        </Button>
      </div>
    );
  }

  if (!data || isLoading) {
    return <Loading heightFull />;
  }

  const { operators, count } = data;

  return (
    <>
      {!isFetching && !isLoading && isStale && (
        <AlertWarning title={t('alert-stale-title')}>
          {t('alert-stale-description')}
        </AlertWarning>
      )}

      <div className="my-4 flex gap-4">
        <Input
          name="search"
          autoFocus
          placeholder={t('input-search-placeholder')}
          disabled={operators.length === 0 && !search}
          defaultValue={search}
          onChange={event => searchDebounce(event.target.value)}
        />

        <Button isLoading={isFetching} onClick={() => refetch()} type="button">
          {t('button-refresh')}
        </Button>

        <Button
          type="button"
          onClick={handleSynchronizeUsers}
          isLoading={syncUsers}
        >
          {t('button-sync')}
        </Button>

        <Link href="/manage/operators/create">
          <Button type="button">{t('button-create')}</Button>
        </Link>
      </div>

      {isFetching ? (
        <Loading heightFull />
      ) : (
        <div className="mb-4 w-full overflow-x-auto">
          {operators.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('table-columns-photo')}</TableHead>
                  <TableHead>{t('table-columns-name')}</TableHead>
                  <TableHead>{t('table-columns-email')}</TableHead>
                  <TableHead>{t('table-columns-permissions')}</TableHead>
                  <TableHead>{t('table-columns-actions')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {operators.map(operator => (
                  <TableRow key={operator.id}>
                    <TableCell />
                    <TableCell>{`${operator.firstName} ${operator.lastName}`}</TableCell>
                    <TableCell>{operator.email}</TableCell>
                    <TableCell>
                      {operator.isOwner
                        ? t('table-data-admin')
                        : operator.permissions.length}
                    </TableCell>
                    <TableCell>
                      {operator.id !== user?.id ? (
                        <Link href={`/manage/operators/${operator.id}`}>
                          <ButtonIcon
                            type="button"
                            aria-label={t('table-actions-view')}
                          >
                            <Edit />
                          </ButtonIcon>
                        </Link>
                      ) : (
                        <ButtonIcon
                          type="button"
                          aria-label={t('table-actions-view')}
                          disabled
                        >
                          <Edit />
                        </ButtonIcon>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <AlertInfo title={t('alert-noData-title')}>
              {t('alert-noData-description')}
            </AlertInfo>
          )}
        </div>
      )}

      {operators.length > 0 && (
        <Pagination
          registersPerPage={registersPerPage}
          totalOfRegisters={count}
        />
      )}
    </>
  );
}
