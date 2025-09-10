import {
  useQuery,
  UseQueryResult,
  UseMutationResult,
  useMutation,
} from '@tanstack/react-query';
import { toast } from 'sonner';

import { api } from '@/lib/api';
import { queryClient } from '@/lib/queryClient';

type IClient = {
  id: string;
  name: string;
  assigned_name: string;
  phone: string;
  avatar?: string;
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

type IUpdateClient = {
  id: string;
  values: object;
};

type ICreateClientResponse = {
  errors: string[];
  dialogId?: string;
};

type IGetClientsParams = {
  search?: string;
  page?: number;
  take?: number;
};

type IGetClientsResponse = {
  clients: IClient[];
  count: number;
};

type IUseClientsParams = {
  search?: string;
  page: number;
  take: number;
};

type IUseClientsQueryResponse = {
  query: UseQueryResult<IGetClientsResponse, IError>;
  create: UseMutationResult<ICreateClientResponse, unknown, unknown, unknown>;
  createMultiples: UseMutationResult<void, unknown, unknown, unknown>;
  update: UseMutationResult<void, unknown, unknown, unknown>;
};

type IUseClientsMutationResponse = {
  create: UseMutationResult<ICreateClientResponse, unknown, unknown, unknown>;
  createMultiples: UseMutationResult<void, unknown, unknown, unknown>;
  update: UseMutationResult<void, unknown, unknown, unknown>;
};

async function updateClient({ id, values }: IUpdateClient): Promise<void> {
  await api.put(`/clients/${id}`, values);
}

async function createClient(values: unknown): Promise<ICreateClientResponse> {
  const response = await api.post('/clients', values);

  return response.data;
}

async function createMultiplesClient(values: unknown): Promise<void> {
  await api.post('/clients/create-multiples', values);
}

async function getClients(
  params?: IGetClientsParams,
): Promise<IGetClientsResponse> {
  if (!params) {
    return { clients: [], count: 0 };
  }

  const response = await api.get<IClient[]>('/clients', {
    params,
  });

  const count = response.headers['x-total-count'];

  return { clients: response.data, count };
}

export function useClients<T extends IUseClientsParams | undefined>(
  params?: T,
): T extends Partial<IUseClientsParams>
  ? IUseClientsQueryResponse
  : IUseClientsMutationResponse {
  const { page, search } = params ?? {};

  const query = useQuery({
    queryKey: ['clients', page, search],
    queryFn: () => getClients(params as IGetClientsParams),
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
    mutationFn: createClient,
    onSuccess: () => {
      return queryClient.invalidateQueries(['clients']);
    },
  });

  const createMultiples = useMutation({
    mutationFn: createMultiplesClient,
    onSuccess: () => {
      return queryClient.invalidateQueries(['clients']);
    },
  });

  const update = useMutation({
    mutationFn: updateClient,
    onSuccess: () => {
      return queryClient.invalidateQueries(['clients']);
    },
  });

  return { query, create, update, createMultiples } as any;
}
