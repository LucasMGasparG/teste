import { useTranslations } from 'next-intl';
import { getTranslations } from 'next-intl/server';

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';

import { BasePage } from '../../_components/base-page';
import { ClientsTable } from './_components/Table';

export async function generateMetadata() {
  const t = await getTranslations('ClientsPage');

  return {
    title: t('metadata-title'),
  };
}

export default function ClientsPage() {
  const t = useTranslations('ClientsPage');

  return (
    <BasePage.Root>
      <BasePage.Header>
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>{t('breadcrumb-manage')}</BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink href="/manage/clients">
                {t('breadcrumb-clients')}
              </BreadcrumbLink>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <BasePage.HeaderTitle>{t('heading')}</BasePage.HeaderTitle>

        <BasePage.HeaderDescription>
          {t('description')}
        </BasePage.HeaderDescription>
      </BasePage.Header>

      <BasePage.Main>
        <ClientsTable />
      </BasePage.Main>
    </BasePage.Root>
  );
}
