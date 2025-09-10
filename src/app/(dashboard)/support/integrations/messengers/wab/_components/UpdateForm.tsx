'use client';

import { CopyButton } from '@/components/CopyButton';
import { AlertDestructive } from '@/components/ui/alert-destructive';
import { AlertInfo } from '@/components/ui/alert-info';
import { AlertSuccess } from '@/components/ui/alert-success';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { IMessenger } from '@/hooks/useMessengers';

import { WabFeaturesForm } from './FeaturesForm';

type IProps = {
  messenger: IMessenger;
};

export function UpdateWabForm({ messenger: { wab, ...messenger } }: IProps) {
  return (
    <Card>
      <div className="grid grid-cols-2 gap-4">
        <div className="grid gap-2">
          <Label htmlFor="id">ID da integração</Label>
          <Input id="id" defaultValue={messenger.id} readOnly />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="name">Nome</Label>
          <Input id="name" defaultValue={messenger.name} readOnly />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="companyId">ID da empresa</Label>
          <Input id="companyId" defaultValue={messenger.companyId} readOnly />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="channelId">Canal da integração</Label>
          <Input id="channelId" defaultValue={messenger.channelId} readOnly />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="whatsAppId">ID do WhatsApp</Label>
          <Input id="whatsAppId" defaultValue={wab?.id} readOnly />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="phoneNumberId">
            ID do telefone do WhatsApp Business
          </Label>
          <Input
            id="phoneNumberId"
            defaultValue={wab?.phoneNumberId}
            readOnly
          />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="wabaId">ID da conta do WhatsApp Business</Label>
          <Input id="wabaId" defaultValue={wab?.wabaId} readOnly />
        </div>

        <div className="flex items-end gap-2">
          <div className="grid flex-1 gap-2">
            <Label htmlFor="pr-4">
              Token de acesso da conta do WhatsApp Business
            </Label>

            <Input
              id="secretKey"
              type="password"
              defaultValue={wab?.accessToken}
              readOnly
            />
          </div>

          <CopyButton
            toolTipLabel="Copiar token"
            type="button"
            aria-label="Copiar token"
            disabled={!wab?.accessToken}
            text={wab?.accessToken}
          />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="templates">Quantidade de templates cadastrados</Label>
          <Input
            id="templates"
            defaultValue={wab?.templates?.length}
            readOnly
          />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="flows">Quantidade de flows cadastrados</Label>
          <Input id="flows" defaultValue={wab?.flows?.length} readOnly />
        </div>
      </div>

      <Separator />

      <WabFeaturesForm messenger={{ wab, ...messenger }} />

      {wab && (
        <>
          <Separator />

          {wab.accessTokenIsValid ? (
            <AlertSuccess title="Token de acesso válido">
              <ul className="ml-4 list-disc">
                {wab.refreshedAt && (
                  <li>
                    Seu token de acesso foi gerado em{' '}
                    {new Date(wab.refreshedAt).toLocaleString('pt-br')}
                  </li>
                )}
                <li>
                  {wab.accessTokenExpiresAt
                    ? `Seu token de acesso vai expirar em ${new Date(
                        wab.accessTokenExpiresAt,
                      ).toLocaleString('pt-br')}`
                    : 'Seu token de acesso não possui data de expiração'}
                </li>
              </ul>

              <Separator className="my-2 bg-green-600" />

              <div className="flex flex-wrap gap-2">
                {wab.accessTokenScopes.map(scope => (
                  <Badge
                    className="border-green-600 bg-inherit text-inherit"
                    key={scope}
                  >
                    {scope}
                  </Badge>
                ))}
              </div>
            </AlertSuccess>
          ) : (
            <AlertDestructive title="Token de acesso inválido">
              {wab.accessTokenExpiresAt &&
                `Seu token de acesso expirou em ${new Date(
                  wab.accessTokenExpiresAt,
                ).toLocaleString('pt-br')}`}
            </AlertDestructive>
          )}

          <AlertInfo title="Informações da Conta do WhatsApp Business">
            <ul className="ml-4 list-disc text-xs font-semibold">
              <li>Status da MM Lite API: {wab.mmLiteApiOnboardedStatus}</li>
            </ul>
          </AlertInfo>

          <AlertInfo title="Informações do número de telefone">
            <ul className="ml-4 list-disc text-xs font-semibold">
              <li>Status: {wab.phoneNumberStatus}</li>
              <li>Score: {wab.phoneNumberQualityScore}</li>
              <li>
                Limite de mensagens diárias iniciadas pela empresa:{' '}
                {wab.phoneNumberMessagingLimitTier}
              </li>
            </ul>
          </AlertInfo>
        </>
      )}
    </Card>
  );
}
