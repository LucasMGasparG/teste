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

import { CreateOperatorForm } from '../_components/CreateForm';

export async function generateMetadata() {
  const t = await getTranslations('CreateOperatorPage');

  return {
    title: t('metadata-title'),
  };
}

export default function Page() {
  const t = useTranslations('CreateOperatorPage');

  return (
    <BasePage.Root>
      <BasePage.Header>
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>{t('breadcrumb-manage')}</BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink href="/manage/operators">
                {t('breadcrumb-operators')}
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink href="/manage/operators/create">
                {t('breadcrumb-create')}
              </BreadcrumbLink>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <BasePage.HeaderTitle>{t('header-title')}</BasePage.HeaderTitle>

        <div className="flex items-end justify-between">
          <BasePage.HeaderDescription>
            {t('description')}
          </BasePage.HeaderDescription>

          <Link href="/manage/operators">
            <Button type="button">{t('button-back')}</Button>
          </Link>
        </div>
      </BasePage.Header>

      <BasePage.Main>
        <CreateOperatorForm />
      </BasePage.Main>
    </BasePage.Root>
  );
}
