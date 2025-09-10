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

import { CreateClientForm } from '../_components/Form';

export async function generateMetadata() {
  const t = await getTranslations('CreateClientPage');

  return {
    title: t('metadata-title'),
  };
}

export default function Page() {
  const t = useTranslations('CreateClientPage');

  return (
    <BasePage.Root>
      <BasePage.Header>
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>{t('manage')}</BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink href="/manage/clients">
                {t('clients')}
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink href="/manage/clients/create">
                {t('create')}
              </BreadcrumbLink>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <BasePage.HeaderTitle>{t('create-client')}</BasePage.HeaderTitle>

        <div className="flex items-end justify-between">
          <BasePage.HeaderDescription>
            {t('form-description')}
          </BasePage.HeaderDescription>

          <Link href="/manage/clients">
            <Button type="button">{t('back')}</Button>
          </Link>
        </div>
      </BasePage.Header>

      <BasePage.Main>
        <CreateClientForm />
      </BasePage.Main>
    </BasePage.Root>
  );
}
