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
import { FormulaCertaManager } from './_components/Manager';

export async function generateMetadata() {
  const t = await getTranslations('FormulaCertaPage');

  return {
    title: t('metadata-title'),
  };
}

export default function Page() {
  const t = useTranslations('FormulaCertaPage');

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
              <BreadcrumbLink href="/support/integrations/formula-certa">
                {t('breadcrumb-pharmapele')}
              </BreadcrumbLink>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <BasePage.HeaderTitle>{t('manage-integration')}</BasePage.HeaderTitle>

        <BasePage.HeaderDescription>
          {t('integration-description')}
        </BasePage.HeaderDescription>
      </BasePage.Header>

      <BasePage.Main>
        <FormulaCertaManager />
      </BasePage.Main>
    </BasePage.Root>
  );
}
