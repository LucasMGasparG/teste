import { getTranslations } from 'next-intl/server';

import { TwoFactorAuthenticatorForm } from './_components/Form';

export async function generateMetadata() {
  const t = await getTranslations('2FAPage');

  return {
    title: t('metadata-title'),
  };
}

export default function Page() {
  return <TwoFactorAuthenticatorForm />;
}
