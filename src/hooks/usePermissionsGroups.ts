import { useQuery } from '@tanstack/react-query';

import { api } from '@/lib/api';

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
  id: string;
  name: string;
  action: string;
};

export type IPermissionGroup = {
  id: string;
  name: string;
  key: string;
  permissions: IPermission[];
};

async function getPermissionsGroups(): Promise<IPermissionGroup[]> {
  const response = await api.get('/permissions-groups');

  return response.data;
}

export function usePermissionsGroups() {
  const query = useQuery<IPermissionGroup[], IError>({
    queryKey: ['permissions'],
    queryFn: getPermissionsGroups,
    retry(failureCount) {
      if (failureCount === 1) {
        return false;
      }

      return true;
    },
  });

  return query;
}
