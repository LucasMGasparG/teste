import { useTranslations } from 'next-intl';
import { getTranslations } from 'next-intl/server';

import { AuthPageTemplate } from '../_components/auth-page-template';
import { LoginForm } from './_components/Form';

export async function generateMetadata() {
  const t = await getTranslations('LoginPage');

  return {
    title: t('metadata-title'),
  };
}

export default function Page() {
  const t = useTranslations('LoginPage');

  return (
    <AuthPageTemplate
      formTitle={t('form-title')}
      formDescription={t('welcome')}
    >
      <LoginForm />
    </AuthPageTemplate>
  );
}
