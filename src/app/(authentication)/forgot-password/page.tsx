import { useTranslations } from 'next-intl';
import { getTranslations } from 'next-intl/server';

import { AuthPageTemplate } from '../_components/auth-page-template';
import { ForgotPasswordForm } from './_components/Form';

export async function generateMetadata() {
  const t = await getTranslations('ForgotPasswordPage');

  return {
    title: t('metadata-title'),
  };
}

export default function Page() {
  const t = useTranslations('ForgotPasswordPage');

  return (
    <AuthPageTemplate
      formTitle={t('form-title')}
      formDescription={t('form-description')}
    >
      <ForgotPasswordForm />
    </AuthPageTemplate>
  );
}
