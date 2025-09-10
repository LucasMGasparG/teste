import { Check, Loader2, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import Link from 'next/link';

import { ButtonIcon } from './ui/button-icon';

type ITrackingType = 'assign_tags' | 'create';

type ITrackingCreateClientsProps = {
  errorsCount: number;
  successCount: number;
  isFinished: boolean;
  onClose: () => void;
  type: ITrackingType;
};

export function TrackingCreateClients({
  errorsCount,
  successCount,
  isFinished,
  type,
  onClose,
}: ITrackingCreateClientsProps) {
  const t = useTranslations('TrackingCreateClientsContext');

  return (
    <div className="bg-secondary flex w-full items-center justify-center gap-4 p-4 drop-shadow-2xl">
      <div>
        <p className="text-secondary-foreground flex items-center gap-2 text-sm font-medium">
          {!isFinished ? (
            <>
              {type === 'create'
                ? t('creation-in-progress')
                : t('tags-assignment-in-progress')}

              <Loader2 className="animate-spin" />
            </>
          ) : (
            <>
              {type === 'create'
                ? t('create-clients-process-finish-message')
                : t('assign-tags-process-finish-message')}

              <Check className="text-emerald-500" />
            </>
          )}
        </p>

        <div className="mt-1 flex justify-center gap-4">
          <span className="text-sm text-emerald-500">
            {t('success-count', { count: successCount })}
          </span>
          <span className="text-destructive text-sm">
            {t('error-count', { count: errorsCount })}
          </span>

          {isFinished && (
            <Link
              href="/manage/clients/process-history"
              className="text-secondary-foreground text-sm underline"
            >
              {t('view-results')}
            </Link>
          )}
        </div>
      </div>

      <ButtonIcon
        variant="destructive"
        type="button"
        aria-label={t('close')}
        onClick={onClose}
      >
        <X />
      </ButtonIcon>
    </div>
  );
}
