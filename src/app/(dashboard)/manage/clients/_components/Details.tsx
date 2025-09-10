'use client';

import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

import { Loading } from '@/components/Loading';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { apiErrorHandler } from '@/errors/apiErrorHandler';
import { api } from '@/lib/api';

import { SendMessageToClientForm } from './SendMessageForm';

type IChannel = {
  id: number;
  name: string;
  transports: string[];
};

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

type IClientDetailsProps = {
  clientId: string;
};

export function ClientDetails({ clientId }: IClientDetailsProps) {
  const t = useTranslations('EditClientPage');
  const tApiErrorHandlerFile = useTranslations('ApiErrorHandlerFile');

  const [errorCode, setErrorCode] = useState<string>();
  const [channels, setChannels] = useState<IChannel[]>();
  const [client, setClient] = useState<IClient>();

  async function fetchInitialData() {
    setErrorCode(undefined);

    await api
      .get(`/clients/data-for-details/${clientId}`)
      .then(response => {
        setChannels(response.data.channels);
        setClient(response.data.client);
      })
      .catch(error => {
        const message = apiErrorHandler({
          errorCode: error.response.data.code,
          defaultErrorMessage: t('error-fetching-client-data'),
          t: tApiErrorHandlerFile,
        });

        setErrorCode(error.response.data.code);

        toast.error(message);
      });
  }

  useEffect(() => {
    void fetchInitialData();
  }, []);

  if (errorCode) {
    return (
      <div className="flex w-full flex-col items-center gap-4">
        <Alert title={t('error')}>
          {t('error-fetching-client-data')}
          <br />
          Error code: {errorCode}
        </Alert>

        <Button className="w-fit" onClick={fetchInitialData} type="button">
          {t('try-again')}
        </Button>
      </div>
    );
  }

  if (!channels || !client) {
    return <Loading heightFull />;
  }

  return (
    <>
      <div className="mb-4 grid grid-cols-[300px_1fr] gap-4">
        <Card className="flex items-center justify-center">
          {client.avatar ? (
            <Image
              src={client.avatar}
              alt={client.name ?? client.assigned_name}
              blurDataURL="/assets/logo-sm.png"
              placeholder="blur"
              width={112}
              height={112}
              className="border-border bg-secondary h-28 w-28 rounded-full border-2 object-cover"
            />
          ) : (
            <div className="bg-secondary flex h-28 w-28 items-center justify-center rounded-full">
              <p className="text-xl font-medium">
                {(client.name ?? client.assigned_name)
                  ?.charAt(0)
                  .toUpperCase() +
                  (client.name ?? client.assigned_name)
                    ?.charAt(1)
                    .toUpperCase()}
              </p>
            </div>
          )}
        </Card>

        <Card>
          <div className="grid grid-cols-2 gap-2">
            <div className="flex items-center gap-2">
              <p className="text-sm">{t('name')}:</p>
              <p>{client.name ?? client.name}</p>
            </div>

            <div className="flex items-center gap-2">
              <p className="text-sm">{t('phone')}:</p>
              <p>{client.phone ?? client.client_phone}</p>
            </div>

            {client.comment && (
              <div className="flex items-center gap-2">
                <p className="text-sm">{t('comment')}:</p>
                <p>{client.comment}</p>
              </div>
            )}
          </div>

          {client.channels.length > 0 && (
            <>
              <hr className="bg-secondary mt-2 mb-4 h-px border-0" />

              <p>{t('client-channels')}:</p>

              <div className="mt-1 flex flex-wrap gap-2">
                {client.channels.map(channel => (
                  <Badge key={channel.id}>{channel.id}</Badge>
                ))}
              </div>
            </>
          )}

          {client.tags.length > 0 && (
            <>
              <Separator />

              <p>{t('client-tags')}:</p>

              <div className="mt-1 flex flex-wrap gap-2">
                {client.tags.map(tag => (
                  <Badge key={tag.id}>{tag.label}</Badge>
                ))}
              </div>
            </>
          )}
        </Card>
      </div>

      <SendMessageToClientForm
        channels={channels.filter(channel =>
          client.channels.find(
            clientChannel => channel.id === clientChannel.id,
          ),
        )}
        client={client}
      />
    </>
  );
}
