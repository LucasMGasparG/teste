'use client';

import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { IMessenger } from '@/hooks/useMessengers';

import { WapFeaturesForm } from './FeaturesForm';

type IProps = {
  messenger: IMessenger;
};

export function UpdateWapForm({ messenger: { wap, ...messenger } }: IProps) {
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
          <Input id="whatsAppId" defaultValue={wap?.id} readOnly />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="whatsAppToken">Token do WhatsApp</Label>
          <Input id="whatsAppToken" defaultValue={wap?.token} readOnly />
        </div>
      </div>

      <Separator />

      <WapFeaturesForm messenger={{ wap, ...messenger }} />
    </Card>
  );
}
