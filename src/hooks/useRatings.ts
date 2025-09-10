import { useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';

import { api } from '@/lib/api';

type ICompany = {
  name: string;
};

type IUser = {
  id: string;
  firstName: string;
  lastName: string;
  image: string;
  company: ICompany;
};

export type IRating = {
  id: string;
  description: string;
  userId?: string;
  rating: number;
  createdAt: Date;
  user?: IUser;
};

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

type IGetRatingsParams = {
  rating?: number;
  page: number;
  take: number;
};

type IGetRatingsResponse = {
  ratings: IRating[];
  ratingsAverage: number;
  count: number;
};

type IUseRatingsParams = {
  rating?: number;
  page: number;
  take: number;
};

async function getRatings(
  params: IGetRatingsParams,
): Promise<IGetRatingsResponse> {
  const response = await api.get('/feedbacks/all', {
    params,
  });

  const count = response.headers['x-total-count'];
  return {
    ratings: response.data.feedbacks,
    ratingsAverage: response.data.ratingsAverage,
    count,
  };
}

export function useRatings(params: IUseRatingsParams) {
  const { page, rating } = params ?? {};

  const query = useQuery<IGetRatingsResponse, IError>({
    queryKey: ['ratings', page, rating],
    queryFn: () => getRatings(params as IGetRatingsParams),
    staleTime: 1000 * 60, // 1 minute
    keepPreviousData: true,
    refetchOnWindowFocus: false,
    retry(failureCount) {
      if (failureCount === 1) {
        return false;
      }

      return true;
    },
    onError: (error: IError) => {
      if (error.response?.status === 403) {
        toast.error('Você não possui permissão para realizar esta ação');
      }
    },
  });

  return { query };
}
