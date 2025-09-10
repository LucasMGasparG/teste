'use client';

import { useTranslations } from 'next-intl';

import { AlertDestructive } from '@/components/ui/alert-destructive';
import { Button } from '@/components/ui/button';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations('ErrorPage');

  return (
    <div className="mx-10 flex h-screen flex-col items-center justify-center">
      <div className="w-full max-w-4xl space-y-4">
        <AlertDestructive title="Algo deu errado !!!">
          <p>{t('alert-error-description')}</p>

          <div className="mt-4 flex flex-col gap-1">
            <strong>{error.digest}</strong>
            <strong>{error.message}</strong>
          </div>
        </AlertDestructive>

        <Button
          type="button"
          className="mx-auto block w-fit px-8"
          onClick={reset}
        >
          {t('try-again-button')}
        </Button>
      </div>
    </div>
  );
}
