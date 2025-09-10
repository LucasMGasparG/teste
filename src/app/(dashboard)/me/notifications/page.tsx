import { useTranslations } from 'next-intl';
import { getTranslations } from 'next-intl/server';

import { AlertWarning } from '@/components/ui/alert-warning';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';

import { BasePage } from '../../_components/base-page';

export async function generateMetadata() {
  const t = await getTranslations('MyNotificationsPage');

  return {
    title: t('metadata-title'),
  };
}

export default function Page() {
  const t = useTranslations('MyNotificationsPage');

  return (
    <BasePage.Root>
      <BasePage.Header>
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbPage>{t('breadcrumb-account')}</BreadcrumbPage>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink href="/me/notifications">
                {t('breadcrumb-notifications')}
              </BreadcrumbLink>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <BasePage.HeaderTitle>{t('page-title')}</BasePage.HeaderTitle>

        <BasePage.HeaderDescription>
          {t('page-description')}
        </BasePage.HeaderDescription>
      </BasePage.Header>

      <BasePage.Main>
        <AlertWarning title={t('alert-title')}>
          {t('alert-description')}
        </AlertWarning>
      </BasePage.Main>
    </BasePage.Root>
  );
}
