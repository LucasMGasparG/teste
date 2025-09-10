import { useTranslations } from 'next-intl';
import Image from 'next/image';

export function Chat2DeskLogo() {
  const t = useTranslations('Chat2DeskLogoComponent');

  return (
    <Image
      src="/assets/logo-sm.png"
      alt={t('chat2desk-logo-alt-text')}
      width={40}
      height={40}
      priority
      unoptimized
    />
  );
}
