'use client';

import { useTranslations } from 'next-intl';

import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/hooks/useAuth';

export function CompanyGeneralSection() {
  const t = useTranslations('MyCompanyPage');
  const { user } = useAuth();

  return (
    <Card>
      <h1 className="text-secondary-foreground text-lg">
        {t('general-info-title')}
      </h1>

      <hr className="border-border" />

      <div className="grid grid-cols-2 gap-4">
        <div className="grid gap-2">
          <Label htmlFor="name">{t('company-name-label')}</Label>
          <Input
            id="name"
            name="name"
            placeholder={t('company-name-placeholder')}
            value={user?.company.name}
            readOnly
          />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="adminEmail">{t('admin-email-label')}</Label>
          <Input
            id="adminEmail"
            name="adminEmail"
            placeholder={t('admin-email-placeholder')}
            value={user?.company.name}
            readOnly
          />
        </div>
      </div>
    </Card>
  );
}
