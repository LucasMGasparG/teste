'use client';

import { deleteCookie, getCookie, setCookie } from 'cookies-next/client';
import { useTranslations } from 'next-intl';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import {
  ReactNode,
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { toast } from 'sonner';

import { Loading } from '@/components/Loading';
import { routes } from '@/constants/routes';
import { supportedLanguages } from '@/constants/supportedLanguages';
import { api } from '@/lib/api';
import { messengersApi } from '@/lib/messengersApi';

type ICompany = {
  id: string;
  name: string;
  token: string;
  email: string;
  isAdmin: boolean;
  allowFlows: boolean;
  importedClients: boolean;
  formulaCertaIntegration?: any;
};

type IPermission = {
  permission: {
    action: string;
  };
};

type IUser = {
  id: string;
  firstName: string;
  lastName: string;
  image: string | null;
  email: string;
  c2dId: string;
  isOwner: boolean;
  isDev: boolean;
  permissions: IPermission[];
  company: ICompany;
};

type IAuthData = {
  user?: IUser;
  token?: string;
  authKey?: string;
  refreshToken?: string;
};

type ISignUpParams = {
  companyName: string;
  ipAddress: string;
  email: string;
  password: string;
  country: string;
  passwordConfirmation: string;
  acceptTerms: boolean;
};

type ISetCookiesParams = {
  token: string;
  refreshToken: string;
  authKey: string;
  isAdmin: boolean;
};

type ILoginData = {
  clientEmail?: string;
  masterPassword?: string;
  turnstileToken: string;
  email: string;
  password: string;
  isMaster: boolean;
};

type IMasterSignInParams = {
  clientEmail: string;
  masterPassword: string;
  turnstileToken: string;
  email: string;
  password: string;
};

type ISignInParams = {
  email: string;
  password: string;
  turnstileToken: string;
};

type IValidate2FACodeParams = {
  oneTimePassword: string;
  turnstileToken?: string;
};

type ILogoutParams = {
  userAction: boolean;
};

type IAuthContextValues = {
  user?: IUser;
  token?: string;
  authKey?: string;
  loginData?: ILoginData;
  signUp: (params: ISignUpParams) => Promise<void>;
  signIn: (params: ISignInParams) => Promise<void>;
  masterSignIn: (params: IMasterSignInParams) => Promise<void>;
  updateUser: (user: IUser) => void;
  validate2FACode: (params: IValidate2FACodeParams) => Promise<void>;
  logout: (params: ILogoutParams) => void;
  me: () => Promise<void>;
};

export const AuthContext = createContext({} as IAuthContextValues);

export function AuthProvider({ children }: { children: ReactNode }) {
  const t = useTranslations('AuthContext');
  const [authData, setAuthData] = useState<IAuthData | null>();
  const [loginData, setLoginData] = useState<ILoginData>();
  const [redirect, setRedirect] = useState<string>();

  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function redirectToPublicPages({
    isRedirect,
  }: {
    isRedirect: boolean;
  }): void {
    if (!routes.public.includes(pathname)) {
      if (isRedirect) {
        const hasSearchParams = searchParams.toString() !== '';

        const redirectUrl =
          pathname + (hasSearchParams ? `?${searchParams.toString()}` : '');

        setRedirect(redirectUrl);
        router.push(`/login?redirect=${redirectUrl}`);
      } else {
        router.push('/login');
      }
    }
  }

  function setHeaders(
    headers: Record<string, string | number | boolean>,
  ): void {
    Object.assign(api.defaults.headers, headers);
    Object.assign(messengersApi.defaults.headers, headers);
  }

  function setCookies({
    authKey,
    token,
    refreshToken,
    isAdmin,
  }: ISetCookiesParams) {
    setCookie('c2dbr.token', token);
    setCookie('c2dbr.authKey', authKey);
    setCookie('c2dbr.refreshToken', refreshToken);
    setCookie('c2dbr.isAdmin', isAdmin);
  }

  const signUp = useCallback(async (data: ISignUpParams) => {
    await api.post('/companies', data);

    router.push('/login');
  }, []);

  function updateUser(user: IUser) {
    setAuthData({
      ...authData,
      user,
    });
  }

  const masterSignIn = useCallback(
    async (data: IMasterSignInParams) => {
      try {
        const response = await api.post('/users/master-authenticate', data);

        const { token, authKey, refreshToken, user } = response.data;

        setCookies({
          token,
          authKey,
          refreshToken,
          isAdmin: user.company.isAdmin,
        });
        setHeaders({
          authorization: `Bearer ${response.data.token}@${response.data.authKey}`,
        });

        setAuthData(response.data);

        router.push(redirect ?? '/chat');

        setRedirect(undefined);
      } catch (error) {
        if (error.response.data.code === '2FA_REQUIRED') {
          setLoginData({
            ...data,
            isMaster: true,
          });

          router.push(redirect ? `/2fa?redirect=${redirect}` : '/2fa');
        } else {
          throw error;
        }
      }
    },
    [redirect],
  );

  const signIn = useCallback(
    async (data: ISignInParams) => {
      try {
        const response = await api.post('/users/authenticate', data);

        const { token, authKey, refreshToken, user } = response.data;

        setCookies({
          token,
          authKey,
          refreshToken,
          isAdmin: user.company.isAdmin,
        });
        setHeaders({
          authorization: `Bearer ${response.data.token}@${response.data.authKey}`,
        });

        setAuthData(response.data);

        router.push(redirect ?? '/chat');

        setRedirect(undefined);
      } catch (error) {
        if (error.response.data.code === '2FA_REQUIRED') {
          setLoginData({
            ...data,
            isMaster: false,
          });

          router.push(redirect ? `/2fa?redirect=${redirect}` : '/2fa');
        } else {
          throw error;
        }
      }
    },
    [redirect],
  );

  const logout = useCallback(({ userAction }: ILogoutParams) => {
    const refreshToken = getCookie('c2dbr.refreshToken');

    api
      .post('/users/logout', {
        refreshToken,
      })
      .catch(() => undefined);

    deleteCookie('c2dbr.token');
    deleteCookie('c2dbr.authKey');
    deleteCookie('c2dbr.refreshToken');
    deleteCookie('c2dbr.isAdmin');

    redirectToPublicPages({ isRedirect: !userAction });

    setAuthData(null);
  }, []);

  const validate2FACode = useCallback(
    async ({ oneTimePassword, turnstileToken }: IValidate2FACodeParams) => {
      const path = loginData?.isMaster
        ? '/users/master-authenticate'
        : '/users/authenticate';

      const response = await api.post(path, {
        ...loginData,
        turnstileToken: turnstileToken ?? loginData?.turnstileToken,
        oneTimePassword,
      });

      const { token, authKey, refreshToken, user } = response.data;

      setCookies({
        token,
        authKey,
        refreshToken,
        isAdmin: user.company.isAdmin,
      });
      setHeaders({
        authorization: `Bearer ${response.data.token}@${response.data.authKey}`,
      });

      setAuthData(response.data);
      setLoginData(undefined);

      router.push(redirect ?? '/chat');

      setRedirect(undefined);
    },
    [loginData, redirect],
  );

  const me = useCallback(async () => {
    const token = getCookie('c2dbr.token')?.toString();
    const authKey = getCookie('c2dbr.authKey')?.toString();

    if (!token || !authKey) {
      logout({ userAction: false });
    } else {
      const response = await api.post('/users/me', undefined, {
        headers: {
          Authorization: `Bearer ${token.toString()}`,
        },
      });

      setAuthData({ authKey, token, user: response.data });

      if (routes.public.includes(pathname)) {
        router.push('/chat');
      }
    }
  }, []);

  useEffect(() => {
    me().catch(logout);

    const locale = getCookie('c2dbr.locale');

    if (!locale) {
      const browserLanguage = navigator.language;

      if (
        supportedLanguages.available.some(
          language => language.code === browserLanguage,
        )
      ) {
        setCookie('c2dbr.locale', navigator.language);

        router.refresh();
      }
    }

    const channel = new BroadcastChannel('logout_actions');

    channel.onmessage = event => {
      if (event.data === 'logout') {
        channel.postMessage('logout_success');

        toast.error(t('session-expired-message'));

        logout({ userAction: false });
      }
    };

    return () => {
      channel.close();
    };
  }, []);

  const values = useMemo(
    () => ({
      signUp,
      signIn,
      masterSignIn,
      ...authData,
      me,
      logout,
      loginData,
      validate2FACode,
      updateUser,
    }),
    [
      signIn,
      masterSignIn,
      signUp,
      authData,
      me,
      logout,
      loginData,
      validate2FACode,
      updateUser,
    ],
  );

  if (authData === undefined) {
    return (
      <AuthContext.Provider value={values}>
        <Loading />
      </AuthContext.Provider>
    );
  }

  if (authData === null && !routes.public.includes(pathname)) {
    return (
      <AuthContext.Provider value={values}>
        <Loading />
      </AuthContext.Provider>
    );
  }

  if (authData !== null && routes.public.includes(pathname)) {
    return (
      <AuthContext.Provider value={values}>
        <Loading />
      </AuthContext.Provider>
    );
  }

  return <AuthContext.Provider value={values}>{children}</AuthContext.Provider>;
}
