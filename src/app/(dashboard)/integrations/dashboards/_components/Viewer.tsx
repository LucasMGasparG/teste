'use client';

import { Loader2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

import { Loading } from '@/components/Loading';
import { AlertDestructive } from '@/components/ui/alert-destructive';
import { AlertWarning } from '@/components/ui/alert-warning';
import { Button } from '@/components/ui/button';
import { apiErrorHandler } from '@/errors/apiErrorHandler';
import { IDashboard } from '@/hooks/useDashboards';
import { api } from '@/lib/api';

export function DashboardsViewer() {
  const t = useTranslations('DashboardsPage');
  const tApiErrorHandlerFile = useTranslations('ApiErrorHandlerFile');

  const [dashboards, setDashboards] = useState<IDashboard[]>([]);
  const [selectedUrl, setSelectedUrl] = useState<string>();
  const [isLoading, setIsLoading] = useState(true);
  const [iframeHasLoaded, setIframeHasLoaded] = useState(true);
  const [errorCode, setErrorCode] = useState<string>();

  async function fetchDashboards() {
    try {
      setIsLoading(true);

      const response = await api.get('/external/dashboards/me');

      setDashboards(response.data);
      setSelectedUrl(response.data[0]?.url);
      setErrorCode(undefined);
    } catch (error) {
      const message = apiErrorHandler({
        errorCode: error.response?.data?.code,
        defaultErrorMessage: t('fetch-error'),
        t: tApiErrorHandlerFile,
      });

      setErrorCode(error.response?.data?.code);

      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    setIframeHasLoaded(false);
  }, [selectedUrl]);

  useEffect(() => {
    void fetchDashboards();
  }, []);

  if (errorCode) {
    return (
      <>
        <AlertDestructive title={t('error')}>
          {t('fetch-error-description')}
          <br />
          <br />
          {errorCode}
        </AlertDestructive>

        <Button
          type="button"
          className="mx-auto mt-4 block w-fit"
          isLoading={isLoading}
          onClick={fetchDashboards}
        >
          {t('try-again')}
        </Button>
      </>
    );
  }

  if (isLoading) {
    return <Loading heightFull />;
  }

  if (dashboards.length === 0) {
    return (
      <>
        <AlertWarning title={t('no-data')}>
          {t('no-data-description')}
        </AlertWarning>

        <Button
          type="button"
          className="mx-auto mt-4 block w-fit"
          onClick={fetchDashboards}
        >
          {t('refresh')}
        </Button>
      </>
    );
  }

  return (
    <div className="h-[735px] w-full space-y-4">
      <div className="border-border bg-card flex w-full flex-wrap gap-2 rounded-lg border p-2">
        {dashboards.map(dashboard => (
          <>
            <input
              type="radio"
              id={dashboard.url}
              className="hidden"
              value={dashboard.url}
              name="dashboard"
              onChange={event =>
                event.target.checked && setSelectedUrl(dashboard.url)
              }
            />

            <label
              htmlFor={dashboard.url}
              data-checked={dashboard.url === selectedUrl}
              className="border-border bg-card text-secondary-foreground data-[checked=true]:bg-secondary cursor-pointer rounded-lg border px-2 py-1 text-xs transition-all data-[checked=true]:cursor-default"
            >
              {dashboard.name}
            </label>
          </>
        ))}
      </div>

      <div className="border-border flex h-full w-full items-center justify-center overflow-hidden rounded-lg border">
        {!iframeHasLoaded && (
          <div className="text-secondary-foreground flex flex-col items-center gap-2">
            <Loader2 className="animate-spin" />

            <p>{t('loading')}</p>
          </div>
        )}

        <iframe
          data-loaded={iframeHasLoaded}
          src={selectedUrl}
          title={selectedUrl}
          onLoad={() => setIframeHasLoaded(true)}
          allowFullScreen
          className="hidden h-full w-full data-[loaded=true]:block"
        />
      </div>
    </div>
  );
}
