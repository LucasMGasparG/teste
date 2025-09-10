import { useTranslations } from 'next-intl';
import { getTranslations } from 'next-intl/server';

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbList,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';

import { BasePage } from '../../_components/base-page';
import { DashboardsViewer } from './_components/Viewer';

export async function generateMetadata() {
  const t = await getTranslations('DashboardsPage');

  return {
    title: t('metadata-title'),
  };
}

export default function Page() {
  const t = useTranslations('DashboardsPage');

  return (
    <BasePage.Root>
      <BasePage.Header>
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbPage>{t('breadcrumb-integrations')}</BreadcrumbPage>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink href="/integrations/dashboards">
                {t('breadcrumb-dashboards')}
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
        <DashboardsViewer />
      </BasePage.Main>
    </BasePage.Root>
  );
}
