import { AlertDestructive } from '@/components/ui/alert-destructive';
import { AlertSuccess } from '@/components/ui/alert-success';
import { Card } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { IMessenger } from '@/hooks/useMessengers';

type IProps = {
  messenger: IMessenger;
};

export function WabSubscribes({ messenger: { wab } }: IProps) {
  if (!wab) {
    return undefined;
  }

  return (
    <Card>
      <h1 className="text-secondary-foreground text-2xl font-medium">
        Assinaturas
      </h1>

      <Separator />

      {!wab.subscribes.length ? (
        <AlertDestructive title="Temos um problema!">
          <p className="max-w-2xl">
            Esta integração não está vinculada a nenhum aplicativo de
            desenvolvedor da Meta, portanto o fluxo de recebimento de mensagens
            e eventos do WhatsApp não está funcional
          </p>
        </AlertDestructive>
      ) : (
        <AlertSuccess title="Tudo certo!">
          <p className="max-w-2xl">
            Esta integração está vinculada nos seguintes aplicativos de
            desenvolvedor da Meta:
            <br />
            <br />
            {wab.subscribes.map(subscribe => (
              <ul key={subscribe.id} className="ml-4 list-disc text-xs">
                <li>
                  {subscribe.name} - {subscribe.id}
                </li>
              </ul>
            ))}
          </p>
        </AlertSuccess>
      )}
    </Card>
  );
}
