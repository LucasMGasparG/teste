'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { ChangeEvent, useEffect, useState } from 'react';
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
import { FormCombobox } from '@/components/ui/form-combobox';
import { FormMultiCombobox } from '@/components/ui/form-multi-combobox';
import { FormSelect } from '@/components/ui/form-select';
import { FormSwitch } from '@/components/ui/form-switch';
import { FormTextarea } from '@/components/ui/form-textarea';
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
import { useAuth } from '@/hooks/useAuth';
import { useClients } from '@/hooks/useClients';
import { IOperator } from '@/hooks/useOperators';
import { useTags } from '@/hooks/useTags';
import { useTrackingCreateClients } from '@/hooks/useTrackingCreateClients';
import { api } from '@/lib/api';

type ISpreadsheet = Array<string[]>;

type ITableData = {
  head: string[];
  body: Array<string[]>;
};

type IFormValues = {
  channelId: string;
  transport: string;
  groupAssignment: boolean;
  assignTo: string;
  tags: Array<{
    label: string;
    value: string;
  }>;
  message: string;
  updateIfExists: boolean;
};

type IClient = {
  name: string;
  phone: string;
  comment: string;
};

type IOperatorGroup = {
  id: string;
  name: string;
  operator_ids: string[];
};

type IChannel = {
  id: string;
  name: string;
  transports: string[];
};

export function CreateMultiplesClientsForm() {
  const t = useTranslations('CreateMultiplesClientsPage');
  const tApiErrorHandlerFile = useTranslations('ApiErrorHandlerFile');

  const formSchemaValidation = z.object({
    channelId: z.string().min(1, t('channel-required')),
    transport: z.string().min(1, t('transport-required')),
    groupAssignment: z.coerce.boolean(),
    assignTo: z
      .string()
      .min(1, t('assign-to-required'))
      .transform(value => Number(value)),
    tags: z
      .array(
        z.object({
          label: z.string().or(z.number()),
          value: z.string().or(z.number()),
        }),
      )
      .default([]),
    message: z.string().optional(),
    updateIfExists: z.coerce.boolean(),
  });

  const spreadsheetSchemaValidation = z
    .array(z.string())
    .refine(
      values =>
        values.every(value => ['name', 'phone', 'comment'].includes(value)),
      {
        message: t('spreadsheet-columns'),
      },
    );

  const { user } = useAuth();

  const permissions = user
    ? user.permissions.map(({ permission }) => permission.action)
    : [];

  const onlyAssignToMePermission =
    !permissions.includes('clients_assign_to_any') && !user?.isOwner;

  const [clients, setClients] = useState<IClient[]>([]);
  const [channels, setChannels] = useState<IChannel[]>();
  const [operators, setOperators] = useState<IOperator[]>();
  const [operatorsGroups, setOperatorsGroups] = useState<IOperatorGroup[]>();
  const [errorCode, setErrorCode] = useState<string>();
  const [spreadsheetImportError, setSpreadsheetImportError] =
    useState<string>();
  const [tableData, setTableData] = useState<ITableData>();
  const router = useRouter();
  const { startTracking } = useTrackingCreateClients();

  const form = useForm<IFormValues>({
    resolver: zodResolver(formSchemaValidation as any),
    defaultValues: {
      assignTo: '',
      channelId: '',
      groupAssignment: false,
      message: '',
      tags: [],
      transport: '',
      updateIfExists: false,
    },
  });

  const groupAssignmentField = form.watch('groupAssignment');
  const channelIdField = form.watch('channelId');

  const selectedChannel = channels?.find(
    channel => channel.id.toString() === channelIdField,
  );

  const transports = selectedChannel ? selectedChannel.transports : [];

  const { createMultiples } = useClients();
  const {
    data,
    fetchNextPage,
    isLoading,
    isFetching,
    isFetchingNextPage,
    hasNextPage,
  } = useTags();

  function handleSelectFile(event: ChangeEvent<HTMLInputElement>) {
    try {
      if (!event.target.files) {
        toast.error(t('select-file'));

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
              name: row[0].toString(),
              phone: row[1],
              comment: row[2]?.toString(),
            }));

            spreadsheetSchemaValidation.parse(head);

            setTableData({ head, body: filteredBody });
            setClients(formattedBody);

            setSpreadsheetImportError(undefined);

            resolve(true);
          } catch (error) {
            if (error instanceof ZodError) {
              setSpreadsheetImportError(t('spreadsheet-format-error'));
            } else {
              setSpreadsheetImportError(t('spreadsheet-read-error'));
            }

            reject(error as Error);
          }
        };
      });

      reader.readAsBinaryString(file);

      toast.promise(promise, {
        loading: t('importing-spreadsheet'),
        success: t('spreadsheet-imported'),
        error: t('spreadsheet-import-error'),
      });
    } catch {
      setSpreadsheetImportError(t('spreadsheet-import-error'));
    }
  }

  const handleCreateMultiplesClients: SubmitHandler<
    IFormValues
  > = async values => {
    try {
      if (clients.length === 0) {
        toast.error(t('import-clients-first'));

        return;
      }

      if (!operatorsGroups) {
        toast.error(t('operators-group-error'));

        return;
      }

      const operatorsGroup = operatorsGroups.find(
        group => group.id === values.assignTo,
      );

      const assignTo = operatorsGroup
        ? operatorsGroup.operator_ids
        : [values.assignTo];
      await createMultiples.mutateAsync({ ...values, assignTo, clients });

      startTracking('create');

      toast.success(t('clients-creation-in-progress'));

      router.push('/manage/clients');
    } catch (error) {
      const message = apiErrorHandler({
        errorCode: error.response?.data?.code,
        defaultErrorMessage: t('client-creation-error'),
        t: tApiErrorHandlerFile,
      });

      toast.error(message);
    }
  };

  async function fetchInitialData() {
    setErrorCode(undefined);

    await api
      .get('/clients/data-for-creation')
      .then(response => {
        setChannels(response.data.channels);
        setOperators(response.data.users);
        setOperatorsGroups(response.data.groups);
      })
      .catch(error => {
        const message = apiErrorHandler({
          errorCode: error.response.data.code,
          defaultErrorMessage: t('fetch-data-error'),
          t: tApiErrorHandlerFile,
        });

        setErrorCode(error.response.data.code);

        toast.error(message);
      });
  }

  function handleDownloadExampleSpreadsheet() {
    const sheetData = [
      ['name', 'phone', 'comment'],
      [`${t('client')} 1`, 5599844552211, `${t('comment')} 1`],
      [`${t('client')} 2`, 5599844552212, `${t('comment')} 2`],
      [`${t('client')} 3`, 5599844552213, `${t('comment')} 3`],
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

  useEffect(() => {
    form.resetField('assignTo');
  }, [groupAssignmentField]);

  useEffect(() => {
    void fetchInitialData();
  }, []);

  if (errorCode) {
    return (
      <div className="flex w-full flex-col items-center gap-4">
        <AlertDestructive title={t('error')}>
          {t('fetch-data-error')}
          <br />
          Error code: {errorCode}
        </AlertDestructive>

        <Button onClick={fetchInitialData} type="button">
          {t('try-again')}
        </Button>
      </div>
    );
  }

  if (!channels || !operators || !operatorsGroups || !data || !user) {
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
          onSubmit={form.handleSubmit(handleCreateMultiplesClients)}
        >
          <FormCombobox
            form={form}
            name="channelId"
            label={t('channel')}
            placeholder={t('select-channel')}
            options={channels.map(({ id, name }) => ({
              label: `${name} - ${id}`,
              value: id.toString(),
            }))}
          />

          <FormSelect
            form={form}
            name="transport"
            label={t('transport')}
            placeholder={t('select-channel')}
            options={transports.map(transport => ({
              label: transport,
              value: transport,
            }))}
          />

          {!onlyAssignToMePermission && (
            <FormSwitch
              form={form}
              name="groupAssignment"
              label={t('assign-to-group')}
            />
          )}

          <FormCombobox
            form={form}
            name="assignTo"
            placeholder={t('assign-to')}
            label={t('assign-to-placeholder')}
            options={
              !groupAssignmentField
                ? operators
                    .filter(operator => {
                      if (onlyAssignToMePermission) {
                        return operator.c2dId === user.c2dId;
                      }

                      return true;
                    })
                    .map(({ c2dId, firstName, lastName }) => ({
                      label: `${firstName} ${lastName}`,
                      value: c2dId.toString(),
                    }))
                : operatorsGroups.map(({ id, name }) => ({
                    label: name,
                    value: id.toString(),
                  }))
            }
          />

          <div className="grid grid-cols-[1fr_auto] items-end gap-4">
            <FormMultiCombobox
              form={form}
              name="tags"
              label={t('tags')}
              placeholder={t('select-tags')}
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

          <FormTextarea
            form={form}
            name="message"
            label={t('message')}
            placeholder={t('enter-message')}
            maxLength={5000}
          />

          <FormSwitch
            form={form}
            name="updateIfExists"
            label={t('update-if-exists')}
          />

          <Button
            className="w-full"
            disabled={clients.length === 0}
            isLoading={form.formState.isSubmitting}
            type="submit"
          >
            {t('create')}
          </Button>
        </BaseForm>
      </Form>

      {spreadsheetImportError && (
        <AlertDestructive title={t('spreadsheet-import-error')}>
          <p className="max-w-3xl">{spreadsheetImportError}</p>
        </AlertDestructive>
      )}

      <Card>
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
              <Label htmlFor="spreadsheet">{t('import-spreadsheet')}</Label>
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
