import { useTranslations } from 'next-intl';
import { getTranslations } from 'next-intl/server';
import Link from 'next/link';

import { BasePage } from '@/app/(dashboard)/_components/base-page';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';

import { CreateMultiplesClientsForm } from '../_components/CreateMultiplesForm';

export async function generateMetadata() {
  const t = await getTranslations('CreateMultiplesClientsPage');

  return {
    title: t('metadata-title'),
  };
}

export default function Page() {
  const t = useTranslations('CreateMultiplesClientsPage');

  return (
    <BasePage.Root>
      <BasePage.Header>
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>{t('breadcrumb-manage')}</BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink>{t('breadcrumb-clients')}</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink href="/manage/clients/create-multiples">
                {t('breadcrumb-create-multiples')}
              </BreadcrumbLink>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <BasePage.HeaderTitle>{t('page-title')}</BasePage.HeaderTitle>

        <div className="flex items-end justify-between">
          <BasePage.HeaderDescription>
            {t('page-description')}
          </BasePage.HeaderDescription>

          <Link href="/manage/clients">
            <Button type="button">{t('back-button')}</Button>
          </Link>
        </div>
      </BasePage.Header>

      <BasePage.Main>
        <CreateMultiplesClientsForm />
      </BasePage.Main>
    </BasePage.Root>
  );
}
