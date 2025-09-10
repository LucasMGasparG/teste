import { useInfiniteQuery, useMutation } from '@tanstack/react-query';

import { api } from '@/lib/api';
import { queryClient } from '@/lib/queryClient';

type INotificationLink = {
  id: string;
  label: string;
  href: string;
};

export type INotification = {
  id: string;
  type: string;
  content: string;
  title: string;
  readAt: Date | null;
  highlight: boolean;
  links: INotificationLink[];
  createdAt: Date;
};

type IGetNotificationsResponse = {
  notifications: INotification[];
  unreadNotifications: string[];
  highlightsNotifications: INotification[];
  count: number;
  nextPage: number;
};

type IGetNotificationsParams = {
  page: number;
  take: number;
};

async function readNotifications(ids: string[]): Promise<void> {
  await api.post('/notifications/read', {
    ids,
  });
}

async function getNotifications({
  page = 1,
  take,
}: IGetNotificationsParams): Promise<IGetNotificationsResponse> {
  const response = await api.get('/notifications/me', {
    params: {
      page,
      take,
    },
  });

  const count = response.headers['x-total-count'];

  const {
    notifications,
    nextPage,
    unreadNotifications,
    highlightsNotifications,
  } = response.data;

  return {
    notifications,
    count,
    nextPage,
    unreadNotifications,
    highlightsNotifications,
  };
}

export function useNotifications() {
  const query = useInfiniteQuery({
    queryKey: ['notifications'],
    queryFn: data => getNotifications({ page: data.pageParam, take: 10 }),
    getNextPageParam: lastPage => lastPage.nextPage,
    staleTime: 1000 * 60, // 1 minute
  });

  const read = useMutation({
    mutationFn: readNotifications,
    onSuccess: () => {
      return queryClient.invalidateQueries(['notifications']);
    },
  });

  return { query, read };
}
