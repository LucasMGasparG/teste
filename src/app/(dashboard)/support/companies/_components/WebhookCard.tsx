import { Edit, Loader2, Trash } from 'lucide-react';

import { CopyButton } from '@/components/CopyButton';
import { Badge } from '@/components/ui/badge';
import { ButtonIcon } from '@/components/ui/button-icon';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { IWebhook } from '@/hooks/useWebhooks';

type ICompanyWebhookCardProps = {
  webhook: IWebhook;
  onUpdate: (webhook: IWebhook) => void;
  toggleActive?: () => void;
  isLoading?: boolean;
  onRemove: (id: string) => void;
};

export function CompanyWebhookCard({
  webhook,
  onRemove,
  onUpdate,
  isLoading,
  toggleActive,
}: ICompanyWebhookCardProps) {
  return (
    <div
      className="border-border space-y-2 rounded-xl border p-4"
      key={webhook.id}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {webhook.status ? (
            <>
              <Switch
                id={webhook.id}
                className="font-medium"
                onCheckedChange={
                  toggleActive ? () => toggleActive() : undefined
                }
                checked={webhook.status === 'enable'}
              />

              <Label htmlFor={webhook.id}>{webhook.name}</Label>

              {isLoading && <Loader2 className="animate-spin" />}
            </>
          ) : (
            <p className="font-medium">{webhook.name}</p>
          )}
        </div>

        <div className="flex gap-2">
          <ButtonIcon
            type="button"
            aria-label="Editar webhook"
            onClick={() => onUpdate(webhook)}
          >
            <Edit />
          </ButtonIcon>

          <ButtonIcon
            variant="destructive"
            type="button"
            aria-label="Remover webhook"
            onClick={() => onRemove(webhook.id)}
          >
            <Trash />
          </ButtonIcon>
        </div>
      </div>

      <hr className="bg-border h-px border-0" />

      <div className="flex items-end gap-2">
        <div className="grid flex-1 gap-2">
          <Label htmlFor={webhook.url}>URL</Label>

          <Input id={webhook.url} value={webhook.url} readOnly />
        </div>

        <CopyButton
          toolTipLabel="Copiar URL"
          text={webhook.url}
          aria-label="Copiar URL"
          type="button"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        {webhook.events.map(event => (
          <Badge key={event}>{event}</Badge>
        ))}
      </div>
    </div>
  );
}
