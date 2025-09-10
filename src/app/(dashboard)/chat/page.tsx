import { getTranslations } from 'next-intl/server';

import IFrame from './_components/IFrame';

export async function generateMetadata() {
  const t = await getTranslations('ChatPage');

  return {
    title: t('metadata-title'),
  };
}

export default function Page() {
  return <IFrame />;
}
