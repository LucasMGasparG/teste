import { Check, Loader2, X } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { ButtonIcon } from './ui/button-icon';

type ITrackingServerProcessProps = {
  processName: string;
  errorsCount: number;
  successCount: number;
  isFinished: boolean;
  errorReport?: string;
  onClose: () => void;
};

export function TrackingServerProcess({
  processName,
  errorsCount,
  successCount,
  isFinished,
  errorReport,
  onClose,
}: ITrackingServerProcessProps) {
  const t = useTranslations('TrackingServerProcessContext');

  function handleDownloadErrorReport() {
    if (errorReport) {
      const a = document.createElement('a');

      a.href = URL.createObjectURL(
        new Blob([errorReport], { type: 'application/json' }),
      );

      a.download = `${processName.replace(/\s/g, '_')}.json`;
      a.click();
    }
  }

  return (
    <div className="bg-secondary flex w-full items-center justify-center gap-4 p-4 drop-shadow-2xl">
      <div>
        <p className="text-secondary-foreground flex items-center gap-2 text-sm font-medium">
          {!isFinished ? (
            <>
              {t('process-running', { name: processName })}

              <Loader2 className="animate-spin" />
            </>
          ) : (
            <>
              {t('process-finish', { processName })}
              <Check className="text-emerald-500" />
            </>
          )}
        </p>

        <div className="mt-1 flex justify-center gap-4">
          <span className="text-sm text-emerald-500">
            {t('success', { count: successCount })}
          </span>
          <span className="text-destructive text-sm">
            {t('error', { count: errorsCount })}
          </span>

          {isFinished && errorReport && (
            <button
              className="text-secondary-foreground text-sm hover:underline"
              type="button"
              onClick={handleDownloadErrorReport}
            >
              {t('download-error-registers')}
            </button>
          )}
        </div>
      </div>

      <ButtonIcon
        variant="destructive"
        type="button"
        aria-label={t('close-button-aria-label')}
        onClick={onClose}
      >
        <X />
      </ButtonIcon>
    </div>
  );
}
