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

import { UpdateOperatorManager } from '../_components/UpdateManager';

type IPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export async function generateMetadata() {
  const t = await getTranslations('EditOperatorPage');

  return {
    title: t('metadata-title'),
  };
}

export default function Page(props: IPageProps) {
  const params = use(props.params);
  const t = useTranslations('EditOperatorPage');

  return (
    <BasePage.Root>
      <BasePage.Header>
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>{t('header-breadcrumb-manage')}</BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink href="/support/companies">
                {t('header-breadcrumb-operators')}
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink href={`/support/companies/${params.id}`}>
                {t('header-breadcrumb-details')}
              </BreadcrumbLink>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <BasePage.HeaderTitle>{t('details-heading')}</BasePage.HeaderTitle>

        <div className="flex items-end justify-between">
          <BasePage.HeaderDescription>
            {t('details-description')}
          </BasePage.HeaderDescription>

          <Link href="/manage/operators">
            <Button type="button">{t('back-button')}</Button>
          </Link>
        </div>
      </BasePage.Header>

      <BasePage.Main>
        <UpdateOperatorManager id={params.id} />
      </BasePage.Main>
    </BasePage.Root>
  );
}
