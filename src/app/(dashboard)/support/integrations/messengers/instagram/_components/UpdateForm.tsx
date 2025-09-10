'use client';

import { CopyButton } from '@/components/CopyButton';
import { AlertDestructive } from '@/components/ui/alert-destructive';
import { AlertSuccess } from '@/components/ui/alert-success';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { IMessenger } from '@/hooks/useMessengers';

type IProps = {
  messenger: IMessenger;
};

export function UpdateInstagramForm({
  messenger: { instagram, ...messenger },
}: IProps) {
  return (
    <Card>
      <div className="grid grid-cols-2 gap-4">
        <div className="grid gap-2">
          <Label htmlFor="id">ID da integração</Label>
          <Input
            id="id"
            name="id"
            placeholder="Digite o ID da integração"
            defaultValue={messenger.id}
            readOnly
          />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="name">Nome</Label>
          <Input
            id="name"
            name="name"
            placeholder="Digite o nome"
            defaultValue={messenger.name}
            readOnly
          />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="companyId">ID da empresa</Label>
          <Input
            id="companyId"
            name="companyId"
            placeholder="Digite o ID da empresa"
            defaultValue={messenger.companyId}
            readOnly
          />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="channelId">Canal da integração</Label>
          <Input
            id="channelId"
            name="channelId"
            placeholder="Digite o canal da integração"
            defaultValue={messenger.channelId}
            readOnly
          />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="instagramId">ID do Instagram</Label>
          <Input
            id="instagramId"
            name="instagramId"
            placeholder="Digite o ID do Instagram"
            defaultValue={instagram?.id}
            readOnly
          />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="pageId">ID da página do Facebook</Label>
          <Input
            id="pageId"
            name="pageId"
            placeholder="Digite o ID da página do Facebook"
            defaultValue={instagram?.pageId}
            readOnly
          />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="igAccountId">ID da conta do Instagram</Label>
          <Input
            id="igAccountId"
            name="igAccountId"
            placeholder="Digite o ID da conta do Instagram"
            defaultValue={instagram?.igAccountId}
            readOnly
          />
        </div>

        <div className="flex items-end gap-2">
          <div className="grid flex-1 gap-2">
            <Label htmlFor="pageToken">
              Token de acesso da página do Facebook
            </Label>

            <Input
              name="pageToken"
              type="password"
              placeholder="Digite o token de acesso da página do Facebook"
              defaultValue={instagram?.pageToken}
              readOnly
            />
          </div>

          <CopyButton
            toolTipLabel="Copiar token"
            type="button"
            aria-label="Copiar token"
            disabled={!instagram?.pageToken}
            text={instagram?.pageToken}
          />
        </div>
      </div>

      {instagram && (
        <>
          <Separator />

          {instagram.accessTokenIsValid ? (
            <AlertSuccess title="Token de acesso válido">
              {instagram.accessTokenExpiresAt
                ? `Seu token de acesso vai expirar em ${new Date(
                    instagram.accessTokenExpiresAt,
                  ).toLocaleString('pt-br')}.`
                : 'Seu token de acesso não possui data de expiração'}
            </AlertSuccess>
          ) : (
            <AlertDestructive title="Token de acesso inválido">
              {instagram.accessTokenExpiresAt &&
                `Seu token de acesso expirou em ${new Date(
                  instagram.accessTokenExpiresAt,
                ).toLocaleString('pt-br')}`}
            </AlertDestructive>
          )}
        </>
      )}
    </Card>
  );
}
