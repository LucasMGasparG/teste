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

import { AssignTagsToClientsForm } from '../_components/AssignTagsForm';

export async function generateMetadata() {
  const t = await getTranslations('AssignTagsToClientsPage');

  return {
    title: t('metadata-title'),
  };
}

export default function Page() {
  const t = useTranslations('AssignTagsToClientsPage');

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
              <BreadcrumbLink href="/manage/clients/assign-tags">
                {t('breadcrumb-assign-tags')}
              </BreadcrumbLink>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <BasePage.HeaderTitle>{t('title')}</BasePage.HeaderTitle>

        <div className="flex items-end justify-between">
          <BasePage.HeaderDescription>
            {t('description')}
          </BasePage.HeaderDescription>

          <Link href="/manage/clients">
            <Button type="button">{t('back-button')}</Button>
          </Link>
        </div>
      </BasePage.Header>

      <BasePage.Main>
        <AssignTagsToClientsForm />
      </BasePage.Main>
    </BasePage.Root>
  );
}
