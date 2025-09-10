import { useTranslations } from 'next-intl';
import { getTranslations } from 'next-intl/server';

import { BasePage } from '../_components/base-page';
import { RatingForm } from './_components/Form';

export async function generateMetadata() {
  const t = await getTranslations('RatingPage');

  return {
    title: t('metadata-title'),
  };
}

export default function Page() {
  const t = useTranslations('RatingPage');

  return (
    <BasePage.Root>
      <BasePage.Header>
        <BasePage.HeaderTitle>{t('header-title')}</BasePage.HeaderTitle>

        <BasePage.HeaderDescription>
          {t('header-description')}
        </BasePage.HeaderDescription>
      </BasePage.Header>

      <BasePage.Main>
        <RatingForm />
      </BasePage.Main>
    </BasePage.Root>
  );
}
