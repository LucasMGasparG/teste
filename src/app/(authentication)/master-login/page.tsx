import { useTranslations } from 'next-intl';
import { getTranslations } from 'next-intl/server';

import { AuthPageTemplate } from '../_components/auth-page-template';
import { MasterLoginForm } from './_components/Form';

export async function generateMetadata() {
  const t = await getTranslations('MasterLoginPage');

  return {
    title: t('metadata-title'),
  };
}

export default function Page() {
  const t = useTranslations('MasterLoginPage');

  return (
    <AuthPageTemplate
      formTitle={t('form-title')}
      formDescription={t('form-description')}
    >
      <MasterLoginForm />
    </AuthPageTemplate>
  );
}
