import axios, { AxiosError, CreateAxiosDefaults } from 'axios';
import { getCookie, deleteCookie, setCookie } from 'cookies-next/client';

import { envs } from '@/envs';

type IApiKey = 'api' | 'cm' | 'om' | 'messengers';

type ISetupApiClientParams = {
  apiKey: IApiKey;
};

type IFailedRequestsQueue = {
  onFailure(err: AxiosError): void;
  onSuccess(token: string): void;
};

let isRefreshing = false;
let failedRequestsQueue: IFailedRequestsQueue[] = [];
let broadcastChannelStatus: 'closed' | 'open' = 'closed';

const isClientSide = typeof window !== 'undefined';

export function setupApiClient({ apiKey }: ISetupApiClientParams) {
  const token = getCookie('c2dbr.token');
  const authKey = getCookie('c2dbr.authKey');

  const headers = {
    authorization: `Bearer ${token}@${authKey}`,
  };

  const apiConfig: Record<IApiKey, CreateAxiosDefaults> = {
    api: {
      baseURL: envs.NEXT_PUBLIC_API_URL,
      headers,
    },
    cm: {
      baseURL: envs.NEXT_PUBLIC_CONVERSATION_METRICS_API_URL,
      headers,
    },
    om: {
      baseURL: envs.NEXT_PUBLIC_OM_API_URL,
      headers,
    },
    messengers: {
      baseURL: envs.NEXT_PUBLIC_MESSENGERS_API_URL,
      headers,
    },
  };

  const config = apiConfig[apiKey];

  const api = axios.create({
    baseURL: config.baseURL,
    headers: config.headers,
  });

  api.interceptors.response.use(
    response => response,
    async (error: AxiosError<any, any>) => {
      if (error.response?.data?.code === 'AUTH_ERROR') {
        const reason =
          error.response?.data?.reason ?? error.response?.data?.message;

        if (reason === 'jwt expired') {
          const originalConfig = error.config;

          if (!isRefreshing) {
            isRefreshing = true;

            const refreshToken = getCookie('c2dbr.refreshToken');

            axios
              .post(`${envs.NEXT_PUBLIC_API_URL}/users/refresh-token`, {
                refreshToken,
              })
              .then(response => {
                api.defaults.headers.Authorization = `Bearer ${response.data.token}@${authKey}`;

                setCookie('c2dbr.token', response.data.token);

                failedRequestsQueue.forEach(request =>
                  request.onSuccess(response.data.token),
                );

                failedRequestsQueue = [];
              })
              .catch(err => {
                failedRequestsQueue.forEach(request => request.onFailure(err));
                failedRequestsQueue = [];

                logout();
              })
              .finally(() => {
                isRefreshing = false;
              });
          }

          return new Promise((resolve, reject) => {
            failedRequestsQueue.push({
              onFailure: (err: AxiosError) => {
                reject(err);
              },
              onSuccess: (authToken: string) => {
                resolve(
                  api({
                    ...originalConfig,
                    headers: {
                      ...originalConfig?.headers,
                      Authorization: `Bearer ${authToken}`,
                    },
                  }),
                );
              },
            });
          });
        }

        logout();
      }

      return Promise.reject(error);
    },
  );

  return api;
}

function logout() {
  failedRequestsQueue = [];

  deleteCookie('c2dbr.token');
  deleteCookie('c2dbr.authKey');
  deleteCookie('c2dbr.refreshToken');

  if (isClientSide) {
    if (broadcastChannelStatus === 'closed') {
      const channel = new BroadcastChannel('logout_actions');

      broadcastChannelStatus = 'open';

      channel.onmessage = event => {
        if (event.data === 'logout_success') {
          broadcastChannelStatus = 'closed';

          channel.close();
        }
      };

      channel.postMessage('logout');
    }
  }
}
