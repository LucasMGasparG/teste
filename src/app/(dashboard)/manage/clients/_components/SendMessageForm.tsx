'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { SubmitHandler, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

import { BaseForm } from '@/app/(dashboard)/_components/base-form';
import { Button } from '@/components/ui/button';
import { Form } from '@/components/ui/form';
import { FormCombobox } from '@/components/ui/form-combobox';
import { FormSelect } from '@/components/ui/form-select';
import { FormTextarea } from '@/components/ui/form-textarea';
import { apiErrorHandler } from '@/errors/apiErrorHandler';
import { api } from '@/lib/api';

type IClient = {
  id: number;
  name: string | null;
  assigned_name: string;
  client_phone: string;
  phone: string;
  avatar: string | null;
  comment: string | null;
  channels: Array<{
    id: number;
    transports: string[];
  }>;
  tags: Array<{
    id: number;
    label: string;
  }>;
};

type IChannel = {
  id: number;
  name: string;
  transports: string[];
};

type ISendMessageToClientFormProps = {
  channels: IChannel[];
  client: IClient;
};

type IFormValues = {
  channelId: string;
  transport: string;
  message: string;
};

export function SendMessageToClientForm({
  channels,
  client,
}: ISendMessageToClientFormProps) {
  const t = useTranslations('EditClientPage');
  const tApiErrorHandlerFile = useTranslations('ApiErrorHandlerFile');

  const formSchemaValidation = z.object({
    channelId: z.string().min(1, t('channel-required')),
    transport: z.string().min(1, t('transport-required')),
    message: z.string().optional(),
  });

  const router = useRouter();

  const form = useForm<IFormValues>({
    resolver: zodResolver(formSchemaValidation as any),
    defaultValues: {
      channelId: '',
      message: '',
      transport: '',
    },
  });

  const channelIdField = form.watch('channelId');

  const selectedChannel = channels?.find(
    channel => channel.id.toString() === channelIdField,
  );

  const transports = selectedChannel ? selectedChannel.transports : [];

  const handleSendMessageToClient: SubmitHandler<
    IFormValues
  > = async values => {
    try {
      const response = await api.post('/clients/send-message', {
        ...values,
        clientId: client.id,
      });

      toast.success(t('message-sent-success'));

      router.push(`/chat?dialogId=${response.data.dialogId}`);
    } catch (error) {
      const message = apiErrorHandler({
        errorCode: error.response.data.code,
        defaultErrorMessage: t('error-sending-message'),
        t: tApiErrorHandlerFile,
      });

      toast.error(message);
    }
  };

  return (
    <Form {...form}>
      <BaseForm
        className="max-w-full"
        onSubmit={form.handleSubmit(handleSendMessageToClient)}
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

        <FormTextarea
          form={form}
          name="message"
          label={t('message')}
          placeholder={t('enter-message')}
          maxLength={5000}
        />

        <Button
          className="w-full"
          isLoading={form.formState.isSubmitting}
          type="submit"
        >
          {t('send')}
        </Button>
      </BaseForm>
    </Form>
  );
}
