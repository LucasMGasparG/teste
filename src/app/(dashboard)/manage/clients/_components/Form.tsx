'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

import { BaseForm } from '@/app/(dashboard)/_components/base-form';
import { Loading } from '@/components/Loading';
import { AlertDestructive } from '@/components/ui/alert-destructive';
import { AlertWarning } from '@/components/ui/alert-warning';
import { Button } from '@/components/ui/button';
import { Form } from '@/components/ui/form';
import { FormCombobox } from '@/components/ui/form-combobox';
import { FormInput } from '@/components/ui/form-input';
import { FormMultiCombobox } from '@/components/ui/form-multi-combobox';
import { FormSelect } from '@/components/ui/form-select';
import { FormSwitch } from '@/components/ui/form-switch';
import { FormTextarea } from '@/components/ui/form-textarea';
import { phoneCountryCodes } from '@/constants/phoneCountryCodes';
import { apiErrorHandler } from '@/errors/apiErrorHandler';
import { useAuth } from '@/hooks/useAuth';
import { useClients } from '@/hooks/useClients';
import { IOperator } from '@/hooks/useOperators';
import { useTags } from '@/hooks/useTags';
import { api } from '@/lib/api';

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

type IFormValues = {
  channelId: string;
  transport: string;
  name: string;
  phone: string;
  email: string;
  countryCode: string;
  comment: string;
  groupAssignment: boolean;
  assignTo: string;
  tags: Array<{
    label: string;
    value: string;
  }>;
  message: string;
  updateIfExists: boolean;
  ignoreNineDigitVerification: boolean;
};

export function CreateClientForm() {
  const t = useTranslations('CreateClientPage');
  const tApiErrorHandlerFile = useTranslations('ApiErrorHandlerFile');
  const { user } = useAuth();

  const formSchemaValidation = z
    .object({
      channelId: z.string().min(1, t('channel-required')),
      transport: z.string().min(1, t('transport-required')),
      name: z.string().min(1, t('name-required')),
      phone: z
        .string()
        .optional()
        .transform(value => value?.replace(/\s/g, '')),
      email: z.string().email(t('email-invalid')).optional(),
      countryCode: z.string().optional(),
      comment: z
        .string()
        .optional()
        .transform(value => value || undefined),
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
        .optional(),
      message: z
        .string()
        .optional()
        .transform(value => value || undefined),
      updateIfExists: z.coerce.boolean(),
      ignoreNineDigitVerification: z.coerce.boolean(),
    })
    .refine(
      values => {
        if (values.transport === 'email') {
          return !!values.email;
        }

        return true;
      },
      {
        message: t('email-required'),
        path: ['email'],
      },
    )
    .refine(
      values => {
        if (values.transport !== 'email') {
          return !!values.phone;
        }

        return true;
      },
      {
        message: t('phone-required'),
        path: ['phone'],
      },
    )
    .transform(values => {
      const { countryCode, phone, email, ...rest } = values;

      if (countryCode && phone) {
        return {
          ...rest,
          phone: `${countryCode}${phone}`,
        };
      }

      return {
        ...rest,
        phone: email,
      };
    });

  const permissions = user
    ? user.permissions.map(({ permission }) => permission.action)
    : [];

  const onlyAssignToMePermission =
    !permissions.includes('clients_assign_to_any') && !user?.isOwner;

  const [errorCode, setErrorCode] = useState<string>();
  const [channels, setChannels] = useState<IChannel[]>();
  const [operators, setOperators] = useState<IOperator[]>();
  const [createClientStepsErrors, setCreateClientStepsErrors] =
    useState<string[]>();
  const [operatorsGroups, setOperatorsGroups] = useState<IOperatorGroup[]>();
  const router = useRouter();

  const { create } = useClients();
  const {
    data,
    fetchNextPage,
    isLoading,
    isFetching,
    isFetchingNextPage,
    hasNextPage,
  } = useTags();

  const form = useForm<IFormValues>({
    resolver: zodResolver(formSchemaValidation as any),
    defaultValues: {
      assignTo: '',
      channelId: '',
      comment: '',
      countryCode: '55',
      groupAssignment: false,
      ignoreNineDigitVerification: false,
      message: '',
      name: '',
      phone: '',
      tags: [],
      transport: '',
      updateIfExists: false,
    },
  });

  const groupAssignmentField = form.watch('groupAssignment');
  const channelIdField = form.watch('channelId');
  const transportField = form.watch('transport');

  const selectedChannel = channels?.find(
    channel => channel.id.toString() === channelIdField,
  );

  const transports = selectedChannel ? selectedChannel.transports : [];

  const handleCreateClient: SubmitHandler<IFormValues> = async values => {
    setCreateClientStepsErrors(undefined);

    try {
      if (!operatorsGroups) {
        toast.error(t('group-fetch-error'));

        return;
      }

      const operatorsGroup = operatorsGroups.find(
        group => group.id === values.assignTo,
      );

      const assignTo = operatorsGroup
        ? operatorsGroup.operator_ids
        : [values.assignTo];

      const client = await create.mutateAsync({
        ...values,
        phone: values.phone ?? values.email,
        assignTo,
      });

      if (client.errors.length > 0) {
        const codes = {
          ERROR_ASSIGN_DIALOG: t('assign-dialog'),
          ERROR_ASSIGN_TAGS_TO_CLIENT: t('assign-tags'),
          ERROR_SEND_TEXT_TO_CLIENT: t('send-text'),
          ERROR_UPDATE_CLIENT_COMMENT: t('update-comment'),
        };

        const stepsErrors = client.errors.map(
          error => codes[error as keyof typeof codes],
        );

        setCreateClientStepsErrors(stepsErrors);

        return;
      }

      toast.success(t('client-created'));

      router.push('/manage/clients');
    } catch (error) {
      const message = apiErrorHandler({
        errorCode: error.response.data.code,
        defaultErrorMessage: t('creation-failed'),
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
          defaultErrorMessage: t('data-fetch-failed'),
          t: tApiErrorHandlerFile,
        });

        setErrorCode(error.response.data.code);

        toast.error(message);
      });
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
        <AlertDestructive title={t('error-title')}>
          {t('data-fetch')}
          <br />
          Error code: {errorCode}
        </AlertDestructive>

        <Button onClick={fetchInitialData} type="button">
          {t('retry')}
        </Button>
      </div>
    );
  }

  if (!channels || !operators || !operatorsGroups || !data || !user) {
    return <Loading heightFull />;
  }

  const options: Array<{ label: string; value: number }> = [];

  data.pages.forEach(page => {
    page.tags.forEach(tag => {
      options.push({ label: tag.label, value: tag.id });
    });
  });

  return (
    <>
      {createClientStepsErrors && (
        <AlertWarning title={t('creation-warning-title')}>
          <div className="space-y-4">
            <p>{t('creation-warning-text')}</p>

            <ul className="ml-4 list-disc text-xs font-medium">
              {createClientStepsErrors?.map(error => (
                <li key={error}>{error}</li>
              ))}
            </ul>

            <Link className="block underline" href="/manage/clients">
              {t('continue')}
            </Link>
          </div>
        </AlertWarning>
      )}

      <Form {...form}>
        <BaseForm onSubmit={form.handleSubmit(handleCreateClient)}>
          <FormCombobox
            form={form}
            name="channelId"
            label={t('channel-label')}
            placeholder={t('channel-placeholder')}
            options={channels.map(({ id, name }) => ({
              label: `${name} - ${id}`,
              value: id.toString(),
            }))}
          />

          <FormSelect
            form={form}
            name="transport"
            label={t('transport-label')}
            placeholder={t('transport-placeholder')}
            options={transports.map(transport => ({
              label: transport,
              value: transport,
            }))}
          />

          <FormInput
            form={form}
            name="name"
            label={t('name-label')}
            placeholder={t('name-placeholder')}
          />

          {transportField === 'email' ? (
            <FormInput
              form={form}
              name="email"
              type="email"
              label={t('email-label')}
              placeholder={t('email-placeholder')}
            />
          ) : (
            <div className="grid grid-cols-[200px_1fr] items-start gap-2">
              <FormSelect
                form={form}
                name="countryCode"
                label={t('country-code-label')}
                placeholder={t('country-code-label')}
                options={phoneCountryCodes.map(({ code, description }) => ({
                  label: description,
                  value: code,
                }))}
              />

              <FormInput
                form={form}
                name="phone"
                label={t('phone-label')}
                type="number"
                onInvalid={event =>
                  event.currentTarget.setCustomValidity(t('phone-invalid'))
                }
                placeholder={t('phone-placeholder')}
              />
            </div>
          )}

          {!onlyAssignToMePermission && (
            <FormSwitch
              form={form}
              name="groupAssignment"
              label={t('group-assignment-label')}
            />
          )}

          {!groupAssignmentField ? (
            <FormCombobox
              form={form}
              name="assignTo"
              placeholder={t('assign-to-label')}
              label={t('assign-to-placeholder')}
              options={operators
                .filter(operator => {
                  if (onlyAssignToMePermission) {
                    return operator.c2dId === user.c2dId;
                  }

                  return true;
                })
                .map(({ c2dId, firstName, lastName }) => ({
                  label: `${firstName} ${lastName}`,
                  value: c2dId,
                }))}
            />
          ) : (
            <FormCombobox
              form={form}
              name="assignTo"
              placeholder={t('assign-to-label')}
              label={t('assign-to-placeholder')}
              options={operatorsGroups.map(({ id, name }) => ({
                label: name,
                value: id,
              }))}
            />
          )}

          <div className="grid grid-cols-[1fr_auto] items-end gap-4">
            <FormMultiCombobox
              form={form}
              name="tags"
              label={t('tags-label')}
              placeholder={t('tags-placeholder')}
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
            label={t('message-label')}
            placeholder={t('message-placeholder')}
            maxLength={5000}
          />

          <FormInput
            form={form}
            name="comment"
            label={t('comment-label')}
            placeholder={t('comment-placeholder')}
          />

          <div className="flex flex-wrap gap-4">
            <FormSwitch
              form={form}
              name="updateIfExists"
              label={t('update-if-exists')}
            />

            <FormSwitch
              form={form}
              name="ignoreNineDigitVerification"
              label={t('ignore-nine-digit')}
            />
          </div>

          <Button
            className="w-full"
            isLoading={form.formState.isSubmitting}
            type="submit"
          >
            {t('submit-button')}
          </Button>
        </BaseForm>
      </Form>
    </>
  );
}
