import {
  UseMutationResult,
  UseQueryResult,
  useMutation,
  useQuery,
} from '@tanstack/react-query';
import { toast } from 'sonner';

import { api } from '@/lib/api';
import { queryClient } from '@/lib/queryClient';

type IWebhookStatus = 'enable' | 'disable';

export type IWebhook = {
  id: string;
  name: string;
  url: string;
  status?: IWebhookStatus;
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

type ICreateWebhookParams = {
  name: string;
  url: string;
  events: string[];
  companyId: string;
};

type IUpdateWebhookParams = {
  id: string;
  name?: string;
  url?: string;
  status?: IWebhookStatus;
  events?: string[];
  companyId: string;
};

type IGetWebhooksParams = {
  companyId?: string;
};

type IDeleteWebhookParams = {
  id: string;
  companyId: string;
};

type IUseWebhooksQueryResponse = {
  query: UseQueryResult<IWebhook[], IError>;
  create: UseMutationResult<void, unknown, ICreateWebhookParams, unknown>;
  update: UseMutationResult<void, unknown, IUpdateWebhookParams, unknown>;
  remove: UseMutationResult<void, unknown, IDeleteWebhookParams, unknown>;
};

type IUseWebhooksResponse = {
  create: UseMutationResult<void, unknown, ICreateWebhookParams, unknown>;
  update: UseMutationResult<void, unknown, IUpdateWebhookParams, unknown>;
  remove: UseMutationResult<void, unknown, IDeleteWebhookParams, unknown>;
};

async function getWebhooks(companyId?: string): Promise<IWebhook[]> {
  if (!companyId) {
    return [];
  }

  const response = await api.get<IWebhook[]>(`/webhooks/${companyId}`);

  return response.data;
}

async function createWebhook(data: ICreateWebhookParams): Promise<void> {
  await api.post('/webhooks', data);
}
async function updateWebhook({
  id,
  ...data
}: IUpdateWebhookParams): Promise<void> {
  await api.put(`/webhooks/${id}`, data);
}

async function deleteWebhook({
  companyId,
  id,
}: IDeleteWebhookParams): Promise<void> {
  await api.delete(`/webhooks/${id}`, {
    data: { companyId },
  });
}

export function useWebhooks<T extends IGetWebhooksParams | undefined>(
  params?: T,
): T extends undefined ? IUseWebhooksResponse : IUseWebhooksQueryResponse {
  const { companyId } = params ?? {};

  const query = useQuery<IWebhook[], IError>({
    queryKey: ['webhooks', companyId],
    queryFn: () => getWebhooks(companyId),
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
    mutationFn: createWebhook,
    onSuccess: () => {
      return queryClient.invalidateQueries(['webhooks']);
    },
    onError: (error: IError) => {
      if (error.response?.status === 403) {
        toast.error('Você não possui permissão para realizar esta ação');
      }
    },
  });

  const update = useMutation({
    mutationFn: updateWebhook,
    onSuccess: () => {
      return queryClient.invalidateQueries(['webhooks']);
    },
    onError: (error: IError) => {
      if (error.response?.status === 403) {
        toast.error('Você não possui permissão para realizar esta ação');
      }
    },
  });

  const remove = useMutation({
    mutationFn: deleteWebhook,
    onSuccess: () => {
      return queryClient.invalidateQueries(['webhooks']);
    },
    onError: (error: IError) => {
      if (error.response?.status === 403) {
        toast.error('Você não possui permissão para realizar esta ação');
      }
    },
  });

  return { query, create, remove, update } as T extends undefined
    ? IUseWebhooksResponse
    : IUseWebhooksQueryResponse;
}
