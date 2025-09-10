import { getTranslations } from 'next-intl/server';

import { ProfileContainer } from './_components/Container';

export async function generateMetadata() {
  const t = await getTranslations('MyProfilePage');

  return {
    title: t('metadata-title'),
  };
}

export default function Page() {
  return <ProfileContainer />;
}
