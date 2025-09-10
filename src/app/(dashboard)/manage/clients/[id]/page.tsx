import { useTranslations } from 'next-intl';
import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { use } from 'react';

import { BasePage } from '@/app/(dashboard)/_components/base-page';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';

import { ClientDetails } from '../_components/Details';

type IPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export async function generateMetadata() {
  const t = await getTranslations('EditClientPage');

  return {
    title: t('metadata-title'),
  };
}

export default function Page(props: IPageProps) {
  const params = use(props.params);
  const t = useTranslations('EditClientPage');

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
              <BreadcrumbLink href={`/manage/clients/${params.id}`}>
                {t('view')}
              </BreadcrumbLink>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <BasePage.HeaderTitle>{t('view-client')}</BasePage.HeaderTitle>

        <div className="flex items-end justify-between">
          <BasePage.HeaderDescription>
            {t('manage-client-info')}
          </BasePage.HeaderDescription>

          <Link href="/manage/clients">
            <Button type="button">{t('back')}</Button>
          </Link>
        </div>
      </BasePage.Header>

      <BasePage.Main>
        <ClientDetails clientId={params.id} />
      </BasePage.Main>
    </BasePage.Root>
  );
}
