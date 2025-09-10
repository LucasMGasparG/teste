'use client';

import {
  Ban,
  Bell,
  CheckCircle,
  CircleAlert,
  Info,
  Loader2,
} from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { ButtonIcon } from '@/components/ui/button-icon';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Separator } from '@/components/ui/separator';
import { apiErrorHandler } from '@/errors/apiErrorHandler';
import { useApiSocket } from '@/hooks/useApiSocket';
import { useAuth } from '@/hooks/useAuth';
import { INotification, useNotifications } from '@/hooks/useNotifications';
import { queryClient } from '@/lib/queryClient';

import { Notification as NotificationElement } from './Notification';

export function Notifications() {
  const t = useTranslations('NotificationsComponent');
  const tApiErrorHandlerFile = useTranslations('ApiErrorHandlerFile');
  const locale = useLocale();
  const { user } = useAuth();
  const { socket } = useApiSocket();
  const [toggleOpen, setToggleOpen] = useState(false);

  const { query, read } = useNotifications();

  const { fetchNextPage, hasNextPage, isFetchingNextPage } = query;

  function isIOS() {
    const browserInfo = navigator.userAgent.toLowerCase();

    if (browserInfo.match('iphone') || browserInfo.match('ipad')) {
      return true;
    }
    if (
      [
        'iPad Simulator',
        'iPhone Simulator',
        'iPod Simulator',
        'iPad',
        'iPhone',
        'iPod',
      ].includes(navigator.platform)
    ) {
      return true;
    }
    return false;
  }

  async function handleReadNotification(id: string) {
    try {
      await read.mutateAsync([id]);
    } catch (error) {
      const message = apiErrorHandler({
        errorCode: error.response?.data?.code,
        defaultErrorMessage: t('read-notification-error-message'),
        t: tApiErrorHandlerFile,
      });

      toast.error(message);
    }
  }

  async function handleReadAllNewNotifications() {
    try {
      if (!query.data) {
        toast.error(t('refresh-page-read-notification-error-message'));

        return;
      }

      await read.mutateAsync(query.data.pages[0].unreadNotifications);
    } catch (error) {
      const message = apiErrorHandler({
        errorCode: error.response?.data?.code,
        defaultErrorMessage: t('read-all-notifications-error-message'),
        t: tApiErrorHandlerFile,
      });

      toast.error(message);
    }
  }

  useEffect(() => {
    if (user && socket) {
      const usersNotificationsListener = `users_notifications:${user.id}`;

      if (!socket.hasListeners(usersNotificationsListener)) {
        socket.on(usersNotificationsListener, (data: INotification) => {
          void queryClient.invalidateQueries(['notifications']);

          if (!isIOS()) {
            new Notification(data.title, {
              body: data.content,
              tag: data.id,
              icon: '/assets/logo-sm.png',
            });
          }
        });
      }
    }
  }, [user, socket]);

  useEffect(() => {
    if (!isIOS()) {
      void Notification.requestPermission();
    }
  }, []);

  const icons = {
    success: (
      <div className="mr-4 flex h-11 w-11 items-center justify-center">
        <CheckCircle className="text-success h-8 w-8" />
      </div>
    ),
    warning: (
      <div className="mr-4 flex h-11 w-11 items-center justify-center">
        <CircleAlert className="h-8 w-8 text-yellow-700" />
      </div>
    ),
    info: (
      <div className="mr-4 flex h-11 w-11 items-center justify-center">
        <Info className="h-8 w-8 text-blue-500" />
      </div>
    ),
    error: (
      <div className="mr-4 flex h-11 w-11 items-center justify-center">
        <CircleAlert className="text-destructive h-8 w-8" />
      </div>
    ),
  };

  const nowTimestamp = Math.floor(new Date().getTime() / 1000);

  const { unreadNotifications = [], highlightsNotifications = [] } =
    query.data?.pages[0] ?? {};

  return (
    <>
      <DropdownMenu open={toggleOpen} onOpenChange={setToggleOpen}>
        <DropdownMenuTrigger asChild>
          <ButtonIcon
            variant="ghost"
            disabled={!query.data}
            type="button"
            aria-label={t('read-all-notifications-error-message')}
            className="relative"
          >
            {query.data ? <Bell /> : <Loader2 className="animate-spin" />}

            {unreadNotifications.length > 0 && (
              <div className="bg-destructive absolute top-1 right-[20%] h-2 w-2 rounded-full" />
            )}
          </ButtonIcon>
        </DropdownMenuTrigger>

        {query.data && (
          <DropdownMenuContent className="mr-4 w-fit max-w-[450px] p-0 drop-shadow-2xl">
            <header className="text-primary-foreground dark:text-secondary-foreground dark:bg-secondary bg-primary flex items-center justify-between">
              <h1 className="px-4 py-2">
                {t('notifications-container-title')}{' '}
                {unreadNotifications.length > 0 &&
                  `(${unreadNotifications.length})`}
              </h1>

              {unreadNotifications.length > 0 && (
                <Button
                  variant="link"
                  type="button"
                  onClick={handleReadAllNewNotifications}
                  className="text-xs text-inherit"
                >
                  {t('mark-all-notifications-how-read-button')}
                </Button>
              )}
            </header>

            <main className="max-h-96 overflow-y-auto">
              {query.data.pages[0].notifications.length > 0 ? (
                query.data.pages.map(page =>
                  page.notifications.map(notification => (
                    <NotificationElement
                      key={notification.id}
                      notification={notification}
                      icons={icons}
                      now={nowTimestamp}
                      onRead={handleReadNotification}
                    />
                  )),
                )
              ) : (
                <div className="bg-accent text-secondary-foreground flex items-center justify-center gap-2 p-4 text-sm font-bold">
                  <Ban className="text-destructive h-4 w-4" />
                  {t('you-dont-have-notifications')}
                </div>
              )}

              {hasNextPage ? (
                <Button
                  className="w-full rounded-none"
                  onClick={() => fetchNextPage()}
                  isLoading={isFetchingNextPage}
                  type="button"
                >
                  {t('load-more-notifications-button')}
                </Button>
              ) : (
                <>
                  {query.data.pages.length > 0 && (
                    <p className="border-border flex items-center justify-center gap-2 border-t py-2 text-xs">
                      <Ban className="text-destructive h-4 w-4" />
                      {t('you-dont-have-more-notifications')}
                    </p>
                  )}
                </>
              )}
            </main>

            {query.data.pages[0].notifications.length > 0 && (
              <Link href="/me/notifications">
                <Button
                  variant="secondary"
                  className="w-full rounded-none text-sm"
                  type="button"
                >
                  {t('see-all-notifications-button')}
                </Button>
              </Link>
            )}
          </DropdownMenuContent>
        )}
      </DropdownMenu>

      {highlightsNotifications.map(notification => {
        const dayAgoInSeconds = 60 * 60 * 24;

        let timeAgo;

        const notificationTimestamp = Math.floor(
          new Date(notification.createdAt).getTime() / 1000,
        );

        const notificationTimeAgo = nowTimestamp - notificationTimestamp;

        if (notificationTimeAgo < 60) {
          timeAgo = t('now');
        } else if (notificationTimeAgo < dayAgoInSeconds) {
          if (notificationTimeAgo / 60 < 60) {
            timeAgo = `${Math.floor(notificationTimeAgo / 60)} ${t(
              'minutes-ago',
            )}`;
          } else if (notificationTimeAgo / (60 * 60) < 24) {
            timeAgo = `${Math.floor(notificationTimeAgo / (60 * 60))} ${t(
              'hours-ago',
            )}`;
          }
        } else {
          timeAgo = new Date(notification.createdAt).toLocaleDateString(locale);
        }

        toast[notification.type as keyof typeof toast](
          notification.title as any,
          {
            id: notification.id,
            classNames: {
              title: 'text-xl font-medium',
              content: 'w-full',
              toast: '!items-start',
            },
            duration: Infinity,
            onDismiss: () => handleReadNotification(notification.id),
            description: (
              <>
                {notification.content}

                <Separator className="my-2" />

                {notification.links.length > 0 && (
                  <div>
                    <h1 className="font-medium">{t('links-title-section')}</h1>

                    <ul className="mt-2 ml-6 list-disc">
                      {notification.links.map(link => (
                        <Link target="_blank" key={link.id} href={link.href}>
                          <li>{link.label}</li>
                        </Link>
                      ))}
                    </ul>
                  </div>
                )}

                <p className="text-end">{timeAgo}</p>
              </>
            ),
          },
        );
      })}
    </>
  );
}
