'use client';

import { useEffect, useState } from 'react';
import { toast } from 'sonner';

import { AlertDestructive } from '@/components/ui/alert-destructive';
import { AlertInfo } from '@/components/ui/alert-info';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { IMessenger } from '@/hooks/useMessengers';
import { messengersApi } from '@/lib/messengersApi';

type IQueue = {
  name: string;
  messages: number;
  consumers: number;
};

type IWapQueuesProps = {
  messenger: IMessenger;
};

const queuesName = {
  baileys_events: 'Recebendo mensagem do WhatsApp',
  handle_wap_messages: 'Formatando mensagens do WhatsApp',
  send_message_to_wap: 'Recebendo mensagem da Chat2Desk',
  wap_messages_events: 'Enviando mensagem para Chat2Desk',
  wap_receive_message: 'Enviando para o WhatsApp',
};

export function WapQueues({ messenger }: IWapQueuesProps) {
  const [queues, setQueues] = useState<IQueue[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  async function fetchQueues() {
    try {
      setIsLoading(true);

      const response = await messengersApi.get(
        `/integrations/${messenger.id}/queues`,
      );

      setQueues(response.data);
    } catch {
      toast.error('Erro ao atualizar filas');
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    void fetchQueues();

    const interval = setInterval(fetchQueues, 15000);

    return () => {
      clearInterval(interval);
    };
  }, []);

  return (
    <Card>
      <div className="flex items-center justify-between">
        <h1 className="text-secondary-foreground text-2xl font-medium">
          Filas
        </h1>

        <Button
          type="button"
          className="max-w-fit"
          onClick={fetchQueues}
          isLoading={isLoading}
        >
          Atualizar
        </Button>
      </div>

      <Separator />

      {queues.find(queue => queue.consumers === 0) && (
        <AlertDestructive title="Erro nas filas">
          Algumas filas não estão com o consumidor ativo, acione o suporte para
          resolver esse problema
        </AlertDestructive>
      )}

      {queues.length > 0 ? (
        <div className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-3">
          {queues.map(queue => {
            const hasMessages = queue.messages > 0;
            const hasConsumer = queue.consumers > 0;

            return (
              <div
                key={queue.name}
                className="border-border flex flex-col items-center rounded-lg border p-2"
              >
                <p className="text-center text-lg">
                  {queuesName[queue.name as keyof typeof queuesName]}
                </p>

                <div>
                  <p className="text-muted-foreground max-w-xl text-sm">
                    Consumidor ativo:{' '}
                    <span
                      data-has-consumer={hasConsumer}
                      className="text-destructive text-base data-[has-consumer=true]:text-green-600"
                    >
                      {`${hasConsumer ? 'SIM' : 'NÃO'}`}
                    </span>
                  </p>
                  <p className="text-muted-foreground max-w-xl text-sm">
                    Mensagens em fila:{' '}
                    <span
                      data-has-messages={hasMessages}
                      className="data-[has-messages=true]:text-destructive text-base text-green-600"
                    >
                      {queue.messages}
                    </span>
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <AlertInfo title="Sem dados">
          Esta integração ainda não possui nenhuma fila ativa
        </AlertInfo>
      )}
    </Card>
  );
}
