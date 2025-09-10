'use client';

import { CheckCheck } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { JSX } from 'react';

import { CustomLink } from '@/components/CustomLink';
import { Separator } from '@/components/ui/separator';
import { INotification } from '@/hooks/useNotifications';

type INotificationProps = {
  notification: INotification;
  now: number;
  icons: Record<string, JSX.Element>;
  onRead: (id: string) => void;
};

export function Notification({
  notification,
  now,
  icons,
  onRead,
}: INotificationProps) {
  const t = useTranslations('NotificationsComponent');
  const locale = useLocale();

  const dayAgoInSeconds = 60 * 60 * 24;

  let timeAgo;

  const notificationTimestamp = Math.floor(
    new Date(notification.createdAt).getTime() / 1000,
  );

  const notificationTimeAgo = now - notificationTimestamp;

  if (notificationTimeAgo < 60) {
    timeAgo = t('now');
  } else if (notificationTimeAgo < dayAgoInSeconds) {
    if (notificationTimeAgo / 60 < 60) {
      timeAgo = `${Math.floor(notificationTimeAgo / 60)} ${t('minutes-ago')}`;
    } else if (notificationTimeAgo / (60 * 60) < 24) {
      timeAgo = `${Math.floor(notificationTimeAgo / (60 * 60))} ${t(
        'hours-ago',
      )}`;
    }
  } else {
    timeAgo = new Date(notification.createdAt).toLocaleDateString(locale);
  }

  return (
    <div
      key={notification.id}
      className="hover:bg-input/30 border-secondary flex px-4 py-3 transition-colors [&+div]:border-t"
      onMouseEnter={
        !!notification.readAt ? () => onRead(notification.id) : undefined
      }
    >
      <div className="relative mt-1">
        {icons[notification.type]}

        {!notification.readAt && (
          <div className="bg-destructive absolute top-0 right-[20%] h-3 w-3 rounded-full" />
        )}
      </div>

      <div className="w-full">
        <span className="ml-auto block w-fit text-end text-xs font-medium">
          {timeAgo}
        </span>

        <h1
          className="text-secondary-foreground mt-1 mr-4 w-72 flex-1 overflow-hidden text-xl font-medium text-ellipsis whitespace-nowrap"
          title={notification.title}
        >
          {notification.title}
        </h1>

        <div>
          <p className="text-secondary-foreground mt-1 w-full text-xs overflow-ellipsis whitespace-normal">
            {notification.content}
          </p>

          {notification.links.length > 0 && (
            <>
              <Separator className="my-2" />

              <p className="text-secondary-foreground text-sm font-medium">
                {t('links-title-section')}
              </p>

              <ul className="ml-6 list-disc">
                {notification.links.map(link => (
                  <CustomLink target="_blank" key={link.id} href={link.href}>
                    <li>{link.label}</li>
                  </CustomLink>
                ))}
              </ul>
            </>
          )}

          {!!notification.readAt && (
            <div className="ml-auto w-fit">
              <CheckCheck className="text-success" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
