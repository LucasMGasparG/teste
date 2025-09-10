import {
  UseMutationResult,
  UseQueryResult,
  useMutation,
  useQuery,
} from '@tanstack/react-query';
import { toast } from 'sonner';

import { messengersApi } from '@/lib/messengersApi';
import { queryClient } from '@/lib/queryClient';

export enum IMessengerFilter {
  CompanyId = 'companyId',
  Messenger = 'messenger',
  Search = 'search',
  IsActive = 'isActive',
}

export enum IFeatureType {
  AllowMarketingMessagesLiteAPI = 'allow-marketing-api',
}

export enum IMessengerType {
  WHATSAPP = 'wap',
  INSTAGRAM = 'instagram',
  WHATSAPP_BUSINESS = 'wab',
}

type ISubscribe = {
  id: string;
  name: string;
  link: string;
};

type IInstagram = {
  id: string;
  name: string;
  token: string;
  pageId: string;
  pageToken: string;
  igAccountId: string;
  accessToken: string;
  createdAt: Date;
  updatedAt: Date;
  accessTokenIsValid: boolean;
  accessTokenExpiresAt?: Date;
  subscribes: ISubscribe[];
};

export type IWabFlow = {
  id: string;
  name: string;
  token: string;
  externalId: string;
  status: string;
  categories: string[];
  whatsAppId: string;
};

export type IWabTemplate = {
  id: string;
  name: string;
  language: string;
  components: Array<{
    type: string;
  }>;
  status: string;
  category: string;
  externalId: string;
  whatsAppId: string;
};

type IWhatsApp = {
  id: string;
  name: string;
  token: string;
};

type IWhatsAppBusiness = {
  id: string;
  wabaId: string;
  accessToken: string;
  phoneNumberId: string;
  accessTokenIsValid: boolean;
  accessTokenScopes: string[];
  accessTokenExpiresAt?: Date;
  phoneNumberStatus: string;
  phoneNumberMessagingLimitTier: string;
  refreshedAt?: Date;
  phoneNumberQualityScore: string;
  mmLiteApiOnboardedStatus?: string;
  subscribes: Array<ISubscribe>;
  templates: IWabTemplate[];
  flows: IWabFlow[];
};

type IError = {
  code?: string;
  message?: string;
  response?: {
    status: number;
    data: {
      code: string;
      traceId?: string;
      message?: string;
    };
  };
};

export type IMessengerFeature = {
  id: string;
  name: string;
  description: string | null;
  messenger: string;
  createdAt: Date;
  updatedAt: Date;
};

export type IMessenger = {
  id: string;
  name: string;
  channelId: string;
  companyId: string;
  companyToken: string;
  type: IMessengerType;
  externalId: string | null;
  externalToken: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  features: IMessengerFeature[];
  wab?: IWhatsAppBusiness;
  instagram?: IInstagram;
  wap?: IWhatsApp;
};

type ICreateMessengerRequest = {
  type: IMessengerType;
  name: string;
  channelId: string;
  companyId: string;
  companyToken: string;
};

type IUpdateMessengerRequest = {
  id: string;
  name?: string;
  isActive?: boolean;
};

type ICreateMessengerResponse = IMessenger;

type IUseMessengersParams = {
  id?: string;
  search?: string;
  page?: number;
  take?: number;
  isActive?: boolean;
  messenger?: IMessengerType;
  companyId?: string;
  isAdmin: boolean;
};

type IUseMessengersQueryResponse = {
  getMessenger: UseQueryResult<IGetMessengerResponse, IError>;
  getMessengers: UseQueryResult<IGetMessengersResponse, IError>;
  createMessenger: UseMutationResult<
    ICreateMessengerResponse,
    unknown,
    unknown,
    unknown
  >;
  deleteMessenger: UseMutationResult<void, unknown, unknown, unknown>;
  updateMessenger: UseMutationResult<
    void,
    unknown,
    IUpdateMessengerRequest,
    unknown
  >;
};

type IUseMessengersMutationResponse = {
  createMessenger: UseMutationResult<
    ICreateMessengerResponse,
    unknown,
    ICreateMessengerRequest,
    unknown
  >;
  deleteMessenger: UseMutationResult<void, unknown, unknown, unknown>;
  updateMessenger: UseMutationResult<
    void,
    unknown,
    IUpdateMessengerRequest,
    unknown
  >;
};

type IGetMessengerParams = {
  id: string;
  isAdmin: boolean;
};

type IGetMessengerResponse = IMessenger;

type IGetMessengersParams = {
  search?: string;
  messenger?: IMessengerType;
  companyId?: string;
  isActive?: boolean;
  page: number;
  take: number;
  isAdmin: boolean;
};

type IGetMessengersResponse = {
  integrations: IMessenger[];
  count: number;
};

async function deleteIntegrationRequest(id: string): Promise<void> {
  await messengersApi.delete(`/integrations/${id}`);
}

async function updateIntegrationRequest({
  id,
  ...values
}: IUpdateMessengerRequest): Promise<void> {
  await messengersApi.put(`/integrations/${id}`, values);
}

async function createIntegrationRequest(
  values: ICreateMessengerRequest,
): Promise<ICreateMessengerResponse> {
  const response = await messengersApi.post<ICreateMessengerResponse>(
    '/integrations',
    values,
  );

  return response.data;
}

async function getIntegration({
  id,
  isAdmin,
}: IGetMessengerParams): Promise<IGetMessengerResponse> {
  if (!id) {
    return {} as IGetMessengerResponse;
  }

  const path = isAdmin ? `/integrations/${id}` : `/integrations/${id}/me`;

  const response = await messengersApi.get<IMessenger>(path);

  return response.data;
}

async function getIntegrations({
  isAdmin,
  ...params
}: IGetMessengersParams): Promise<IGetMessengersResponse> {
  const { page, take } = params;

  if (!page || !take) {
    return {} as IGetMessengersResponse;
  }

  const path = isAdmin ? '/integrations' : '/integrations/me';

  const response = await messengersApi.get<IGetMessengersResponse>(path, {
    params,
  });

  return response.data;
}

export function useMessengers<T extends IUseMessengersParams | undefined>(
  params?: T,
): T extends Partial<IUseMessengersParams>
  ? IUseMessengersQueryResponse
  : IUseMessengersMutationResponse {
  const { search, page, id, isAdmin, isActive, companyId, messenger, take } =
    params ?? {};

  const getMessengers = useQuery<IGetMessengersResponse, IError>({
    queryKey: [
      'messengers',
      search,
      page,
      isAdmin,
      isActive,
      take,
      companyId,
      messenger,
    ],
    queryFn: () => getIntegrations(params as IGetMessengersParams),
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

  const getMessenger = useQuery<IGetMessengerResponse, IError>({
    queryKey: ['messengers', id, isAdmin],
    queryFn: () => getIntegration(params as IGetMessengerParams),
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

  const createMessenger = useMutation({
    mutationFn: createIntegrationRequest,
    onSuccess: () => {
      return queryClient.invalidateQueries(['messengers']);
    },
  });

  const updateMessenger = useMutation({
    mutationFn: updateIntegrationRequest,
    onSuccess: () => {
      return queryClient.invalidateQueries(['messengers']);
    },
  });

  const deleteMessenger = useMutation({
    mutationFn: deleteIntegrationRequest,
    onSuccess: () => {
      return queryClient.invalidateQueries(['messengers']);
    },
  });

  return {
    getMessengers,
    getMessenger,
    deleteMessenger,
    createMessenger,
    updateMessenger,
  } as any;
}
