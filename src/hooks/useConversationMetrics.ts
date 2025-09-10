import { useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';

import { cmApi } from '@/lib/cmApi';

export type IMetricsCompany = {
  id: string;
  companyName: string;
  adminEmail: string;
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

type IGetMetricsCompaniesResponse = {
  companies: IMetricsCompany[];
  count: number;
};

type IUseDashboardsParams = {
  search?: string;
  page: number;
  take: number;
};

async function getMetricsCompanies(
  params: unknown,
): Promise<IGetMetricsCompaniesResponse> {
  const response = await cmApi.get('/companies/find', {
    params,
  });

  return {
    companies: response.data,
    count: response.headers['x-total-count'],
  };
}

export function useConversationMetrics(params: IUseDashboardsParams) {
  const { page, search } = params;

  const query = useQuery<IGetMetricsCompaniesResponse, IError>({
    queryKey: ['conversation-metrics', search, page],
    queryFn: () => getMetricsCompanies(params),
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
