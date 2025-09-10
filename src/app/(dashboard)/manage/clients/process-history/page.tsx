import { useTranslations } from 'next-intl';
import { getTranslations } from 'next-intl/server';

import { BasePage } from '@/app/(dashboard)/_components/base-page';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';

import { CreateClientsHistoryTable } from '../_components/CreateClientsHistoryTable';

export async function generateMetadata() {
  const t = await getTranslations('ClientsProcessHistoryPage');

  return {
    title: t('metadata-title'),
  };
}

export default function Page() {
  const t = useTranslations('ClientsProcessHistoryPage');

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
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink href="/manage/clients/process-history">
                {t('breadcrumb-process-history')}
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
        <CreateClientsHistoryTable />
      </BasePage.Main>
    </BasePage.Root>
  );
}
