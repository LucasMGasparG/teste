import {
  UseMutationResult,
  UseQueryResult,
  useMutation,
  useQuery,
} from '@tanstack/react-query';
import { toast } from 'sonner';

import { api } from '@/lib/api';
import { queryClient } from '@/lib/queryClient';

export type ITrigger = {
  id: string;
  name: string;
  url: string;
  events: string[];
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

type ICreateTriggerParams = {
  name: string;
  url: string;
  events: string[];
  companyId: string;
};

type IUpdateTriggerParams = {
  id: string;
  name?: string;
  url?: string;
  events?: string[];
  companyId: string;
};

type IGetTriggersParams = {
  companyId?: string;
};

type IUseTriggersQueryResponse = {
  query: UseQueryResult<ITrigger[], IError>;
  create: UseMutationResult<void, unknown, ICreateTriggerParams, unknown>;
  update: UseMutationResult<void, unknown, IUpdateTriggerParams, unknown>;
  remove: UseMutationResult<void, unknown, string, unknown>;
};

type IUseTriggersResponse = {
  create: UseMutationResult<void, unknown, ICreateTriggerParams, unknown>;
  update: UseMutationResult<void, unknown, IUpdateTriggerParams, unknown>;
  remove: UseMutationResult<void, unknown, string, unknown>;
};

async function getTriggers(companyId?: string): Promise<ITrigger[]> {
  if (!companyId) {
    return [];
  }

  const response = await api.get(`/triggers/${companyId}`);

  return response.data;
}

async function createTrigger(data: ICreateTriggerParams): Promise<void> {
  await api.post('/triggers', data);
}

async function updateTrigger({
  id,
  ...data
}: IUpdateTriggerParams): Promise<void> {
  await api.put(`/triggers/${id}`, data);
}

async function deleteTrigger(id: string): Promise<void> {
  await api.delete(`/triggers/${id}`);
}

export function useTriggers<T extends IGetTriggersParams | undefined>(
  params?: T,
): T extends undefined ? IUseTriggersResponse : IUseTriggersQueryResponse {
  const { companyId } = params ?? {};

  const query = useQuery<ITrigger[], IError>({
    queryKey: ['triggers', companyId],
    queryFn: () => getTriggers(companyId),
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
    mutationFn: createTrigger,
    onSuccess: () => {
      return queryClient.invalidateQueries(['triggers']);
    },
    onError: (error: IError) => {
      if (error.response?.status === 403) {
        toast.error('Você não possui permissão para realizar esta ação');
      }
    },
  });

  const update = useMutation({
    mutationFn: updateTrigger,
    onSuccess: () => {
      return queryClient.invalidateQueries(['triggers']);
    },
    onError: (error: IError) => {
      if (error.response?.status === 403) {
        toast.error('Você não possui permissão para realizar esta ação');
      }
    },
  });

  const remove = useMutation({
    mutationFn: deleteTrigger,
    onSuccess: () => {
      return queryClient.invalidateQueries(['triggers']);
    },
    onError: (error: IError) => {
      if (error.response?.status === 403) {
        toast.error('Você não possui permissão para realizar esta ação');
      }
    },
  });

  return { query, create, remove, update } as any;
}
