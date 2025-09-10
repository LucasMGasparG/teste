import {
  UseMutationResult,
  UseQueryResult,
  useMutation,
  useQuery,
} from '@tanstack/react-query';
import { toast } from 'sonner';

import { api } from '@/lib/api';
import { queryClient } from '@/lib/queryClient';

export type ICompany = {
  id: string;
  name: string;
  token: string;
  email: string;
  importedClients: boolean;
  allowFlows: boolean;
  _count: {
    users: number;
  };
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

type IGetCompaniesParams = {
  id?: string;
  search?: string;
  page?: number;
  take?: number;
};

type IGetCompaniesResponse = {
  companies: ICompany[];
  count: number;
};

type IImportCompanyParams = {
  name: string;
  email: string;
  token: string;
};

type IUseCompaniesParams = {
  id?: string;
  search?: string;
  page?: number;
  take?: number;
};

type IUseCompaniesQueryResponse = {
  oneCompany: UseQueryResult<ICompany, IError>;
  query: UseQueryResult<IGetCompaniesResponse, IError>;
  create: UseMutationResult<void, unknown, IImportCompanyParams, unknown>;
};

type IUseCompaniesMutationResponse = {
  oneCompany: UseQueryResult<ICompany, IError>;
  query: UseQueryResult<IGetCompaniesResponse, IError>;
  create: UseMutationResult<void, unknown, IImportCompanyParams, unknown>;
};

async function importCompany(data: IImportCompanyParams): Promise<void> {
  await api.post('/companies/import', data);
}

async function getCompanyById({ id }: IGetCompaniesParams): Promise<ICompany> {
  if (!id) {
    return {} as ICompany;
  }

  const path = `/companies/${id}`;

  const response = await api.get<ICompany>(path);

  return response.data;
}

async function getCompanies(
  params?: IGetCompaniesParams,
): Promise<IGetCompaniesResponse> {
  if (!params) {
    return { companies: [], count: 0 };
  }

  const response = await api.get('/companies', {
    params,
  });

  const count = response.headers['x-total-count'];
  return { companies: response.data, count };
}

export function useCompanies<T extends IUseCompaniesParams | undefined>(
  params?: T,
): T extends undefined
  ? IUseCompaniesMutationResponse
  : IUseCompaniesQueryResponse {
  const { page, search, id } = params ?? {};
  const query = useQuery<IGetCompaniesResponse, IError>({
    queryKey: ['companies', page, search],
    queryFn: () => getCompanies(params as IUseCompaniesParams),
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

  const oneCompany = useQuery<ICompany, IError>({
    queryKey: ['companies', id],
    queryFn: () => getCompanyById(params as IUseCompaniesParams),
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

  const create = useMutation({
    mutationFn: importCompany,
    onSuccess: () => {
      return queryClient.invalidateQueries(['companies']);
    },
  });

  return { oneCompany, query, create } as any;
}
