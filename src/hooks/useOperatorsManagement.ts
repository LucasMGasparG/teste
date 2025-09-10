import { useMutation, useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';

import { apiErrorHandler } from '@/errors/apiErrorHandler';
import { omApi } from '@/lib/omApi';
import { queryClient } from '@/lib/queryClient';

export type IFunilCompany = {
  id: string;
  companyId: string;
  companyName: string;
  adminEmail: string;
  spreadSheetId: string;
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

type IUseOperatorsManagementParams = {
  search?: string;
  page?: number;
  take?: number;
};

type IListFunilCompaniesQueryResponse = {
  companies: IFunilCompany[];
  count: number;
};

type ICreateFunilCompanyReponse = {
  company: IFunilCompany;
  webhook: string;
};

async function listCompaniesQuery(
  params: unknown,
): Promise<IListFunilCompaniesQueryResponse> {
  const { data } = await omApi.get('/funil', {
    params,
  });

  return {
    companies: data.companies,
    count: data.companies.length,
  };
}

async function deleteCompanyQuery(id: string): Promise<void> {
  try {
    await omApi.delete(`/funil/${id}`);

    toast.success('Empresa deletada com sucesso');
  } catch (err) {
    const message = apiErrorHandler({
      errorCode: err.response.data.code,
      defaultErrorMessage: 'Erro ao deletar empresa',
    });

    toast.error(message);
  }
}

async function createCompanyQuery(values: unknown): Promise<IFunilCompany> {
  try {
    const response = await omApi.post<ICreateFunilCompanyReponse>(
      '/funil',
      values,
    );

    toast.success('Empresa integrada com sucesso');

    return response.data.company;
  } catch (err) {
    const message = apiErrorHandler({
      errorCode: err.response.data.code,
      defaultErrorMessage: 'Erro ao integrar empresa',
    });

    toast.error(message);

    return {} as IFunilCompany;
  }
}

export function useOperatorsManagement<
  T extends IUseOperatorsManagementParams | undefined,
>(params?: T) {
  const { page, search } = params ?? {};

  const listCompanies = useQuery<IListFunilCompaniesQueryResponse, IError>({
    queryKey: ['operators-management', search, page],
    queryFn: () => listCompaniesQuery(params),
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

  const createCompany = useMutation({
    mutationFn: createCompanyQuery,
    onSuccess: () => {
      return queryClient.invalidateQueries(['operators-management']);
    },
  });

  const deleteCompany = useMutation({
    mutationFn: deleteCompanyQuery,
    onSuccess: () => {
      return queryClient.invalidateQueries(['operators-management']);
    },
  });

  return {
    listCompanies,
    deleteCompany,
    createCompany,
  };
}
