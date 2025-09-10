'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { ChangeEvent, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import * as xlsx from 'xlsx';
import { ZodError, z } from 'zod';

import { BaseForm } from '@/app/(dashboard)/_components/base-form';
import { Loading } from '@/components/Loading';
import { AlertDestructive } from '@/components/ui/alert-destructive';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Form } from '@/components/ui/form';
import { FormMultiCombobox } from '@/components/ui/form-multi-combobox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { apiErrorHandler } from '@/errors/apiErrorHandler';
import { useTags } from '@/hooks/useTags';
import { useTrackingCreateClients } from '@/hooks/useTrackingCreateClients';
import { api } from '@/lib/api';

type ISpreadsheet = Array<string[]>;

type ITableData = {
  head: string[];
  body: Array<string[]>;
};

type IFormValues = {
  tags: Array<{
    label: string;
    value: string;
  }>;
};

type IClient = {
  name: string;
  phone: string;
};

export function AssignTagsToClientsForm() {
  const t = useTranslations('AssignTagsToClientsPage');
  const tApiErrorHandlerFile = useTranslations('ApiErrorHandlerFile');

  const formSchemaValidation = z.object({
    tags: z
      .array(
        z
          .object({
            label: z.string().or(z.number()),
            value: z.string().or(z.number()),
          })
          .transform(value => value.value),
      )
      .nonempty({
        message: t('validation-select-tags'),
      }),
  });

  const spreadsheetSchemaValidation = z
    .array(z.string())
    .refine(
      values => values.every(value => ['name', 'phone'].includes(value)),
      {
        message: t('validation-spreadsheet'),
      },
    );

  const [clients, setClients] = useState<IClient[]>([]);
  const [spreadsheetImportError, setSpreadsheetImportError] =
    useState<string>();
  const router = useRouter();
  const { startTracking } = useTrackingCreateClients();
  const [tableData, setTableData] = useState<ITableData>();

  const form = useForm<IFormValues>({
    resolver: zodResolver(formSchemaValidation as any),
    defaultValues: {
      tags: [],
    },
  });

  const {
    data,
    fetchNextPage,
    isLoading,
    isFetching,
    isFetchingNextPage,
    hasNextPage,
    refetch,
    error: err,
  } = useTags();

  function handleSelectFile(event: ChangeEvent<HTMLInputElement>) {
    try {
      if (!event.target.files) {
        toast.error(t('error-select-file'));

        return;
      }

      const file = event.target.files[0];

      const reader = new FileReader();

      const promise = new Promise((resolve, reject) => {
        reader.onload = e => {
          try {
            const chunks = e.target?.result;

            const workbook = xlsx.read(chunks, { type: 'binary' });

            const firstSheetName = workbook.SheetNames[0];
            const worksheet = workbook.Sheets[firstSheetName];

            const sheet = xlsx.utils.sheet_to_json(worksheet, {
              header: 1,
              blankrows: true,
            }) as ISpreadsheet;

            const [head, ...body] = sheet;

            const filteredBody = body.reduce((acc, row) => {
              const duplicated = acc.find(accRow => {
                if (row[1] === undefined || accRow[1] === row[1]) {
                  return true;
                }

                return false;
              });

              if (!duplicated) {
                acc.push(row);
              }

              return acc;
            }, [] as string[][]);

            const formattedBody = filteredBody.map(row => ({
              name: row[0],
              phone: row[1],
            }));

            spreadsheetSchemaValidation.parse(head);

            setTableData({ head, body: filteredBody });
            setClients(formattedBody);

            setSpreadsheetImportError(undefined);

            resolve(true);
          } catch (error) {
            if (error instanceof ZodError) {
              setSpreadsheetImportError(error.errors[0].message);
            } else {
              setSpreadsheetImportError(t('error-read-sheet'));
            }

            reject(error as Error);
          }
        };
      });

      reader.readAsBinaryString(file);

      toast.promise(promise, {
        loading: t('loading-importing-sheet'),
        success: t('success-importing-sheet'),
        error: t('error-importing-sheet'),
      });
    } catch {
      setSpreadsheetImportError(t('error-importing-sheet'));
    }
  }

  const handleAssignTagsToMultiplesClients: SubmitHandler<
    IFormValues
  > = async values => {
    try {
      if (clients.length === 0) {
        toast.error(t('error-import-clients'));

        return;
      }

      await api.post('/clients/assign-tags', {
        tags: values.tags,
        clients,
      });

      startTracking('assign_tags');

      toast.success(t('success-assigning-tags'));

      router.push('/manage/clients');
    } catch (error) {
      const message = apiErrorHandler({
        errorCode: error.response?.data?.code,
        defaultErrorMessage: t('error-assigning-tags'),
        t: tApiErrorHandlerFile,
      });

      toast.error(message);
    }
  };

  function handleDownloadExampleSpreadsheet() {
    const sheetData = [
      ['name', 'phone'],
      [`${t('client')} 1`, 5599844552211],
      [`${t('client')} 2`, 5599844552212],
      [`${t('client')} 3`, 5599844552213],
    ];

    const workbook = xlsx.utils.book_new();

    const worksheet = xlsx.utils.aoa_to_sheet(sheetData);

    xlsx.utils.book_append_sheet(workbook, worksheet);

    const sheetBuffer = xlsx.write(workbook, { type: 'buffer' });

    const blob = new Blob([sheetBuffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = `planilha-exemplo-${Math.floor(
      new Date().getTime() / 1000,
    )}`;
    link.click();

    URL.revokeObjectURL(url);
  }

  function resetSpreadsheet() {
    setClients([]);
    setTableData(undefined);
  }

  if (err) {
    return (
      <div className="flex w-full flex-col items-center gap-4">
        <AlertDestructive title={t('error')}>
          {t('error-fetching-data')}
          <br />
          Error code: {err.response?.data.code}
        </AlertDestructive>

        <Button onClick={() => refetch()} type="button">
          {t('try-again')}
        </Button>
      </div>
    );
  }

  if (!data) {
    return <Loading heightFull />;
  }

  const options: Array<{ label: string; value: number | string }> = [];

  data.pages.forEach(page => {
    page.tags.forEach(tag => {
      options.push({ label: tag.label, value: tag.id });
    });
  });

  return (
    <div className="w-full space-y-4">
      <Form {...form}>
        <BaseForm
          className="max-w-full"
          onSubmit={form.handleSubmit(handleAssignTagsToMultiplesClients)}
        >
          <div className="grid grid-cols-[1fr_auto] items-end gap-4">
            <FormMultiCombobox
              form={form}
              name="tags"
              label={t('tags-label')}
              placeholder={t('select-tags-placeholder')}
              options={options}
            />

            <Button
              onClick={() => fetchNextPage()}
              isLoading={isFetching || isFetchingNextPage || isLoading}
              disabled={!hasNextPage}
              type="button"
            >
              {t('load-more')}
            </Button>
          </div>

          <Button
            className="w-full"
            disabled={clients.length === 0}
            isLoading={form.formState.isSubmitting}
            type="submit"
          >
            {t('assign-tags')}
          </Button>
        </BaseForm>
      </Form>

      <Card>
        {spreadsheetImportError && (
          <AlertDestructive title={t('error-importing-sheet')}>
            <p className="max-w-3xl">{spreadsheetImportError}</p>
          </AlertDestructive>
        )}

        <div className="flex w-full items-end justify-end gap-4">
          {tableData ? (
            <Button
              variant="destructive"
              onClick={resetSpreadsheet}
              type="button"
            >
              {t('reset')}
            </Button>
          ) : (
            <div className="grid gap-2">
              <Label htmlFor="spreadsheet">{t('import-file-label')}</Label>
              <Input
                type="file"
                id="spreadsheet"
                onChange={handleSelectFile}
                accept="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
              />
            </div>
          )}

          <Button
            className="w-fit"
            type="button"
            onClick={handleDownloadExampleSpreadsheet}
          >
            {t('example-spreadsheet')}
          </Button>
        </div>
      </Card>

      {tableData && (
        <>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t('name')}</TableHead>
                <TableHead>{t('phone')}</TableHead>
                <TableHead>{t('comment')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tableData.body.map((row, index) => {
                const postion = index + 1;

                if (postion <= 10) {
                  return (
                    <TableRow key={row[0]}>
                      {row.map(rowData => (
                        <TableCell key={rowData}>{rowData}</TableCell>
                      ))}
                    </TableRow>
                  );
                }

                return undefined;
              })}
            </TableBody>
          </Table>

          {tableData.body.length > 10 && (
            <div className="bg-secondary mt-4 rounded-xl py-2 text-center">
              <p>{t('more-clients', { count: tableData.body.length - 10 })}</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
