import { useTranslations } from 'next-intl';
import { getTranslations } from 'next-intl/server';

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';

import { BasePage } from '../../_components/base-page';
import { CompanyApiSection } from './_components/ApiSection';
import { CompanyGeneralSection } from './_components/GeneralSection';

export async function generateMetadata() {
  const t = await getTranslations('MyCompanyPage');

  return {
    title: t('metadata-title'),
  };
}

export default function Page() {
  const t = useTranslations('MyCompanyPage');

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
              <BreadcrumbLink href="/me/company">
                {t('breadcrumb-company')}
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
        <CompanyGeneralSection />

        <CompanyApiSection />
      </BasePage.Main>
    </BasePage.Root>
  );
}
