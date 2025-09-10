import { useInfiniteQuery } from '@tanstack/react-query';

import { api } from '@/lib/api';

type IError = {
  message?: string;
  response?: {
    status: number;
    data: {
      code: string;
      message?: string;
    };
  };
};

export type ITag = {
  id: number;
  group_id: number;
  group_name: string;
  label: string;
  description: string;
};

type IGetTagsParams = {
  page?: number;
  take: number;
};

type IGetTagsResponse = {
  tags: ITag[];
  count: number;
  nextPage: number;
};

async function getTags({
  page = 1,
  take,
}: IGetTagsParams): Promise<IGetTagsResponse> {
  const response = await api.get('/companies/tags', {
    params: {
      page,
      take,
    },
  });

  const count = response.headers['x-total-count'];

  const { tags, nextPage } = response.data;

  return { tags, count, nextPage };
}

export function useTags() {
  const query = useInfiniteQuery<IGetTagsResponse, IError>({
    queryKey: ['tags'],
    queryFn: data => getTags({ page: data.pageParam, take: 200 }),
    getNextPageParam: lastPage => lastPage.nextPage,
    staleTime: 1000 * 60, // 1 minute
  });

  return query;
}
