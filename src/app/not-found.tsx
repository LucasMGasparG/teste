import { Home } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { getTranslations } from 'next-intl/server';
import Image from 'next/image';
import Link from 'next/link';

import { Button } from '@/components/ui/button';

export async function generateMetadata() {
  const t = await getTranslations('NotFoundPage');

  return {
    title: t('metadata-title'),
  };
}

export default function NotFound() {
  const t = useTranslations('NotFoundPage');

  return (
    <div className="bg-background flex h-screen w-full flex-col items-center justify-center lg:flex-row">
      <Image
        src="/assets/not-found.svg"
        alt={t('not-found-image-alt-text')}
        className="h-[500px] w-[500px]"
        width={500}
        height={500}
        unoptimized
      />

      <div className="mx-4 text-center lg:text-start">
        <h1 className="text-secondary-foreground text-4xl font-bold">
          {t('page-title')}
        </h1>

        <p className="mx-auto mt-2 w-full max-w-lg text-sm lg:mx-0">
          {t('page-description')}
        </p>

        <Link className="mx-auto mt-8 block w-fit lg:w-full" href="/chat">
          <Button
            className="flex w-full items-center justify-center gap-2"
            type="button"
          >
            <Home />
            {t('homepage-button')}
          </Button>
        </Link>
      </div>
    </div>
  );
}
