'use client';

import { Edit } from 'lucide-react';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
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
import { useClients } from '@/hooks/useClients';
import { useTrackingServerProcess } from '@/hooks/useTrackingServerProcess';
import { api } from '@/lib/api';

const registersPerPage = 10;

export function ClientsTable() {
  const t = useTranslations('ClientsPage');
  const tApiErrorHandlerFile = useTranslations('ApiErrorHandlerFile');
  const { user } = useAuth();
  const { startTracking } = useTrackingServerProcess();
  const [inProgress, setInProgress] = useState(false);
  const [search, setSearch] = useState<string>();
  const searchParams = useSearchParams();

  const page = Number(searchParams.get('page')) || 1;

  const {
    query: { data, isLoading, isFetching, refetch, isStale, error },
  } = useClients({
    page,
    take: registersPerPage,
    search,
  });

  const searchDebounce = useDebouncedCallback(
    (value: string) => setSearch(value.trim()),
    1000,
  );

  async function handleSyncClients() {
    try {
      setInProgress(true);

      await api.post('/contacts/sync', {
        companyToken: user?.company.token,
      });

      startTracking(t('start-tracking-name'));

      toast.success(t('sync-started'));
    } catch (err) {
      setInProgress(false);

      const { code } = err.response.data;

      const message = apiErrorHandler({
        errorCode: code,
        defaultErrorMessage: t('sync-error'),
        t: tApiErrorHandlerFile,
      });

      toast.error(message);
    }
  }

  if (error) {
    return (
      <>
        <AlertDestructive title={t('error-title')}>
          {t('error-fetching')}
          <br />
          Error code: {error.response?.data.code}
        </AlertDestructive>

        <Button
          className="mx-auto block"
          onClick={() => refetch()}
          type="button"
        >
          {t('retry-button')}
        </Button>
      </>
    );
  }

  if (!data || isLoading) {
    return <Loading heightFull />;
  }

  const { clients, count } = data;

  return (
    <>
      {!isFetching && !isLoading && isStale && (
        <AlertWarning title={t('obsolete-title')}>
          {t('obsolete-info')}
        </AlertWarning>
      )}

      <div className="my-4 flex w-full gap-4">
        <Input
          name="search"
          autoFocus
          placeholder={t('search-placeholder')}
          disabled={clients.length === 0 && !search}
          defaultValue={search}
          onChange={event => searchDebounce(event.target.value)}
        />

        <Button isLoading={isFetching} onClick={() => refetch()} type="button">
          {t('update-button')}
        </Button>

        {user?.company.importedClients && (
          <Button
            disabled={inProgress}
            onClick={handleSyncClients}
            type="button"
          >
            {t('sync-button')}
          </Button>
        )}

        <Link href="/manage/clients/create">
          <Button type="button">{t('create-button')}</Button>
        </Link>

        <Link href="/manage/clients/create-multiples">
          <Button type="button">{t('create-multiples-button')}</Button>
        </Link>
      </div>

      {isFetching ? (
        <Loading heightFull />
      ) : (
        <div className="mb-4 w-full overflow-x-auto">
          {clients.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('photo')}</TableHead>
                  <TableHead>{t('name')}</TableHead>
                  <TableHead>{t('phone')}</TableHead>
                  <TableHead>{t('actions')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {clients.map(client => (
                  <TableRow key={client.id}>
                    <TableCell>
                      {client.avatar ? (
                        <Image
                          src={client.avatar}
                          alt={client.assigned_name ?? client.name}
                          width={48}
                          height={48}
                          blurDataURL="/assets/logo-sm.png"
                          placeholder="blur"
                          className="border-border bg-card h-12 w-12 rounded-full border object-cover"
                          unoptimized
                        />
                      ) : (
                        <div className="bg-border flex h-12 w-12 items-center justify-center rounded-full" />
                      )}
                    </TableCell>
                    <TableCell>{client.assigned_name ?? client.name}</TableCell>
                    <TableCell>{client.phone}</TableCell>
                    <TableCell>
                      <Link href={`/manage/clients/${client.id}`}>
                        <ButtonIcon type="button" aria-label={t('view-client')}>
                          <Edit />
                        </ButtonIcon>
                      </Link>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <AlertInfo title={t('no-data-title')}>{t('no-data')}</AlertInfo>
          )}
        </div>
      )}

      {clients.length > 0 && (
        <Pagination
          registersPerPage={registersPerPage}
          totalOfRegisters={count}
        />
      )}
    </>
  );
}
