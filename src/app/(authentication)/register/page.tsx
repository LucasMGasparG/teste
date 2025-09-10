import { useTranslations } from 'next-intl';
import { getTranslations } from 'next-intl/server';

import { AuthPageTemplate } from '../_components/auth-page-template';
import { RegisterForm } from './_components/Form';

export async function generateMetadata() {
  const t = await getTranslations('RegisterPage');

  return {
    title: t('metadata-title'),
  };
}

export default function Page() {
  const t = useTranslations('RegisterPage');

  return (
    <AuthPageTemplate
      formTitle={t('form-title')}
      formDescription={t('form-description')}
    >
      <RegisterForm />
    </AuthPageTemplate>
  );
}
