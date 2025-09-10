import { useTranslations } from 'next-intl';
import { getTranslations } from 'next-intl/server';

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
} from '@/components/ui/breadcrumb';

import { BasePage } from '../../_components/base-page';
import { OperatorsTable } from './_components/Table';

export async function generateMetadata() {
  const t = await getTranslations('OperatorsPage');

  return {
    title: t('metadata-title'),
  };
}

export default function Page() {
  const t = useTranslations('OperatorsPage');

  return (
    <BasePage.Root>
      <BasePage.Header>
        <Breadcrumb>
          <BreadcrumbItem>{t('breadcrumb-manage-link')}</BreadcrumbItem>
          <BreadcrumbItem>
            <BreadcrumbLink href="/manage/operators">
              {t('breadcrumb-operators-link')}
            </BreadcrumbLink>
          </BreadcrumbItem>
        </Breadcrumb>

        <BasePage.HeaderTitle>{t('header-title')}</BasePage.HeaderTitle>

        <BasePage.HeaderDescription>
          {t('header-description')}
        </BasePage.HeaderDescription>
      </BasePage.Header>

      <BasePage.Main>
        <OperatorsTable />
      </BasePage.Main>
    </BasePage.Root>
  );
}
