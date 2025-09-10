'use client';

import { JSX } from 'react';

import { useAuth } from '@/hooks/useAuth';

type ICanSeeProps<T extends string | string[]> = {
  action: T;
  onlyAdminCompany?: boolean;
  children: any;
} & T extends string[]
  ? {
      action: T;
      operator: 'some' | 'every';
      children: any;
      onlyAdminCompany?: boolean;
    }
  : {
      action: T;
      operator?: 'some' | 'every';
      children: any;
      onlyAdminCompany?: boolean;
    };

export function CanSee<T extends string | string[]>({
  action,
  operator,
  onlyAdminCompany,
  children,
}: ICanSeeProps<T>): JSX.Element | null {
  const { user } = useAuth();

  if (!user) {
    return null;
  }

  if (onlyAdminCompany && !user.company.isAdmin) {
    return null;
  }

  const { permissions } = user;

  const actions = Array.isArray(action) ? action : [action];

  if (actions.length === 0) {
    return children;
  }

  const havePermission = (act: string) =>
    permissions.some(({ permission }) => permission.action === act);

  const canSee =
    operator === 'every'
      ? actions.every(havePermission)
      : actions.some(havePermission);

  if (!canSee && !user?.isOwner) {
    return null;
  }

  return children;
}
