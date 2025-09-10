/* eslint-disable no-console */
'use client';

import { useTranslations } from 'next-intl';
import Script from 'next/script';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { envs } from '@/envs';

type IInstagramSignUpButtonProps = {
  className?: string;
  onSignUp: (params: IFbLoginResponse) => void;
  onError: (params: IFbLoginResponse) => void;
};

export function InstagramSignUpButton({
  onError,
  onSignUp,
  ...rest
}: IInstagramSignUpButtonProps) {
  const t = useTranslations('Common');

  const [scriptHasLoaded, setScriptHasLoaded] = useState(false);

  function fbInit() {
    FB.init({
      appId: envs.NEXT_PUBLIC_META_APP_ID,
      autoLogAppEvents: true,
      xfbml: true,
      version: 'v23.0',
    });
  }

  function onScriptLoad() {
    setScriptHasLoaded(true);
    fbInit();
  }

  function launchInstagramSignUp() {
    FB.login(
      response => {
        console.log(response);

        if (response.authResponse) {
          onSignUp(response);
        } else {
          onError(response);
        }
      },
      {
        config_id: envs.NEXT_PUBLIC_META_INSTAGRAM_SIGNUP_CONFIG_ID,
        response_type: 'code',
        override_default_response_type: true,
      },
    );
  }

  return (
    <>
      <Button
        type="button"
        onClick={launchInstagramSignUp}
        disabled={!scriptHasLoaded}
        isLoading={!scriptHasLoaded}
        {...rest}
      >
        {t('start-register')}
      </Button>

      <Script
        async
        defer
        crossOrigin="anonymous"
        onLoad={onScriptLoad}
        src="https://connect.facebook.net/en_US/sdk.js"
      />
    </>
  );
}
