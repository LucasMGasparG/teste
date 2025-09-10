'use client';

import { useTranslations } from 'next-intl';
import { useErrorBoundary } from 'react-error-boundary';

import { AlertDescription } from './ui/alert';
import { Button } from './ui/button';

type IErrorBoundaryFallbackProps = {
  error: Error;
};

export function ErrorBoundaryFallback({ error }: IErrorBoundaryFallbackProps) {
  const t = useTranslations('Common');
  const { resetBoundary } = useErrorBoundary();

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <AlertDescription title="Erro">
        {error.stack}
        <br />
        Error code: {error.message}
      </AlertDescription>

      <Button onClick={resetBoundary} className="w-fit" type="button">
        {t('try-again')}
      </Button>
    </div>
  );
}
