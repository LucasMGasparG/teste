import { useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';

import { api } from '@/lib/api';

type IFormulaCerta = {
  id: string;
  companyId: string;
  franchiseeId: string;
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

type IGetFormulaCertaIntegrationsResponse = {
  integrations: IFormulaCerta[];
  count: number;
};

type IUseFormulaCertaParams = {
  search?: string;
  page: number;
  take: number;
};

async function getIntegrations(
  params: unknown,
): Promise<IGetFormulaCertaIntegrationsResponse> {
  const response = await api.get('/external/formula-certa/all', {
    params,
  });

  return {
    integrations: response.data,
    count: response.headers['x-total-count'],
  };
}

export function useFormulaCerta(params: IUseFormulaCertaParams) {
  const { page, search } = params;

  const query = useQuery<IGetFormulaCertaIntegrationsResponse, IError>({
    queryKey: ['formula_certa', search, page],
    queryFn: () => getIntegrations(params),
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
