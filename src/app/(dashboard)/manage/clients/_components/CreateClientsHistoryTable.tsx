'use client';

import { FileDown } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import * as xlsx from 'xlsx';

import { Loading } from '@/components/Loading';
import { AlertDestructive } from '@/components/ui/alert-destructive';
import { AlertInfo } from '@/components/ui/alert-info';
import { Button } from '@/components/ui/button';
import { ButtonIcon } from '@/components/ui/button-icon';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { api } from '@/lib/api';

type ICreationHistoryClient = {
  name: string;
  phone: string;
  comment?: string;
  status: string;
  tags?: string[];
  errorCode?: string;
  errors?: string[];
  date: string;
};

type IClientsCreationHistory = {
  processId: string;
  companyId: string;
  startedAt: number;
  finishedAt: number;
  type: 'assign_tags' | 'create';
  expiresIn: number;
  clients: Array<ICreationHistoryClient>;
};

export function CreateClientsHistoryTable() {
  const t = useTranslations('ClientsProcessHistoryPage');

  const [histories, setHistories] = useState<IClientsCreationHistory[]>([]);
  const [errorCode, setErrorCode] = useState<string | undefined>();
  const [isLoading, setIsLoading] = useState(true);

  function handleDownloadSpreadsheet(clients: ICreationHistoryClient[]) {
    const data = [
      [
        t('column-name'),
        t('column-phone'),
        t('column-comment'),
        t('column-status'),
        t('column-errors'),
      ],
      ...clients.map(client => [
        client.name,
        client.phone,
        client.comment,
        client.status,
        client.errors?.join(', ') ?? client.errorCode,
      ]),
    ];

    const workbook = xlsx.utils.book_new();
    const worksheet = xlsx.utils.aoa_to_sheet(data);
    xlsx.utils.book_append_sheet(workbook, worksheet);

    const sheetBuffer = xlsx.write(workbook, { type: 'buffer' });
    const blob = new Blob([sheetBuffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `creation-history-${Math.floor(
      new Date().getTime() / 1000,
    )}`;
    link.click();
    URL.revokeObjectURL(url);
  }

  function fetchHistories() {
    setIsLoading(true);
    setErrorCode(undefined);

    api
      .get('/clients/creation-history')
      .then(response => {
        setHistories(response.data);
      })
      .catch(error => {
        setErrorCode(error.response?.data?.code);
      })
      .finally(() => setIsLoading(false));
  }

  useEffect(() => {
    fetchHistories();
  }, []);

  if (errorCode) {
    return (
      <>
        <AlertDestructive title={t('get-history-error-title')}>
          <p className="max-w-xl">{t('get-history-error-description')}</p>
          <br />
          Error code: {errorCode}
        </AlertDestructive>

        <Button
          type="button"
          onClick={fetchHistories}
          className="mx-auto mt-4 block"
        >
          {t('retry-button')}
        </Button>
      </>
    );
  }

  if (isLoading) {
    return <Loading heightFull />;
  }

  if (histories.length === 0) {
    return (
      <>
        <AlertInfo title={t('no-history-title')}>
          <p className="max-w-xl">{t('no-history-description')}</p>
        </AlertInfo>

        <Button
          type="button"
          onClick={fetchHistories}
          className="mx-auto mt-4 block"
        >
          {t('refresh-button')}
        </Button>
      </>
    );
  }

  return (
    <div className="mb-4 w-full overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t('column-process-id')}</TableHead>
            <TableHead>{t('column-successful-clients')}</TableHead>
            <TableHead>{t('column-error-clients')}</TableHead>
            <TableHead>{t('column-process-start')}</TableHead>
            <TableHead>{t('column-process-end')}</TableHead>
            <TableHead>{t('column-type')}</TableHead>
            <TableHead>{t('column-actions')}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {histories.map(
            ({ processId, clients, finishedAt, type, startedAt }) => (
              <TableRow key={processId}>
                <TableCell>{processId}</TableCell>
                <TableCell>
                  {clients.filter(client => client.status === 'success').length}
                </TableCell>
                <TableCell>
                  {clients.filter(client => client.status === 'error').length}
                </TableCell>
                <TableCell>{startedAt}</TableCell>
                <TableCell>{finishedAt}</TableCell>
                <TableCell>
                  {type === 'create' ? t('type-create') : t('type-assign-tags')}
                </TableCell>
                <TableCell>
                  <ButtonIcon
                    type="button"
                    aria-label={t('download-button')}
                    onClick={() => handleDownloadSpreadsheet(clients)}
                  >
                    <FileDown />
                  </ButtonIcon>
                </TableCell>
              </TableRow>
            ),
          )}
        </TableBody>
      </Table>
    </div>
  );
}
