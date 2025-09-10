import { useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';

import { api } from '@/lib/api';

export type IDashboard = {
  id: string;
  name: string;
  url: string;
  companyId: string;
  createdAt: Date;
  company: {
    name: string;
  };
};

type IError = {
  code?: string;
  message?: string;
  response?: {
    status: number;
    data: {
      code: string;
      message?: string;
    };
  };
};

type IGetDashboardsResponse = {
  dashboards: IDashboard[];
  count: number;
};

type IUseDashboardsParams = {
  search?: string;
  page: number;
  take: number;
};

async function getDashboards(params: unknown): Promise<IGetDashboardsResponse> {
  const response = await api.get('/external/dashboards', {
    params,
  });

  return {
    dashboards: response.data,
    count: response.headers['x-total-count'],
  };
}

export function useDashboards(params: IUseDashboardsParams) {
  const { page, search } = params;

  const query = useQuery<IGetDashboardsResponse, IError>({
    queryKey: ['dashboards', search, page],
    queryFn: () => getDashboards(params),
    staleTime: 1000 * 60,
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

  return query;
}
