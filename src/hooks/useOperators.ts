import {
  UseMutationResult,
  UseQueryResult,
  useMutation,
  useQuery,
} from '@tanstack/react-query';
import { toast } from 'sonner';

import { api } from '@/lib/api';
import { queryClient } from '@/lib/queryClient';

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

type IPermission = {
  action: string;
};

type IUserPermission = {
  id: string;
  permissionId: string;
  userId: string;
  permission: IPermission;
};

export type IOperator = {
  id: string;
  firstName: string;
  lastName: string;
  image: string | null;
  isOwner: boolean;
  email: string;
  c2dId: string;
  permissions: IUserPermission[];
};

type IGetOperatorsParams = {
  page: number;
  take: number;
  search?: string;
};

type IGetOperatorsResponse = {
  count: number;
  operators: IOperator[];
};

type IUseOperatorsParams = {
  id?: string;
  page?: number;
  take?: number;
  search?: string;
};

type IUseOperatorsQueryResponse = {
  query: UseQueryResult<IGetOperatorsResponse, IError>;
  create: UseMutationResult<void, unknown, unknown, unknown>;
  update: UseMutationResult<void, unknown, IUpdateOperatorParams, unknown>;
  updatePermissions: UseMutationResult<
    void,
    unknown,
    IUpdateOperatorParams,
    unknown
  >;
  remove: UseMutationResult<void, unknown, string, unknown>;
};

type IUseOperatorsMutationResponse = {
  create: UseMutationResult<void, unknown, unknown, unknown>;
  update: UseMutationResult<void, unknown, IUpdateOperatorParams, unknown>;
  remove: UseMutationResult<void, unknown, string, unknown>;
};

type IUpdateOperatorParams = {
  id: string;
  data: object;
};

async function deleteOperator(id: string): Promise<void> {
  await api.delete(`/users/${id}`);
}

async function updateOperator({
  id,
  data,
}: IUpdateOperatorParams): Promise<void> {
  await api.put(`/users/${id}`, data);
}

async function updateOperatorPermissions({
  id,
  data,
}: IUpdateOperatorParams): Promise<void> {
  await api.put(`/users/permissions/${id}`, data);
}

async function createOperator(data: unknown): Promise<void> {
  await api.post('/users', data);
}

async function getOperators(
  params?: IGetOperatorsParams,
): Promise<IGetOperatorsResponse> {
  const response = await api.get('/users/by-company/me', {
    params,
  });

  const count = response.headers['x-total-count'];

  return { operators: response.data, count };
}

export function useOperators<T extends IUseOperatorsParams | undefined>(
  params?: T,
): T extends IUseOperatorsParams
  ? IUseOperatorsQueryResponse
  : IUseOperatorsMutationResponse {
  const { page, search } = params ?? {};

  const query = useQuery({
    queryKey: ['operators', page, search],
    queryFn: () => getOperators(params as IGetOperatorsParams),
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
    mutationFn: createOperator,
    onSuccess: () => {
      return queryClient.invalidateQueries(['roles']);
    },
  });

  const update = useMutation({
    mutationFn: updateOperator,
    onSuccess: () => {
      return queryClient.invalidateQueries(['roles']);
    },
  });

  const updatePermissions = useMutation({
    mutationFn: updateOperatorPermissions,
    onSuccess: () => {
      return queryClient.invalidateQueries(['roles']);
    },
  });

  const remove = useMutation({
    mutationFn: deleteOperator,
    onSuccess: () => {
      return queryClient.invalidateQueries(['roles']);
    },
  });

  return { query, create, update, remove, updatePermissions } as any;
}
