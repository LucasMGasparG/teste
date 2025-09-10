/* eslint-disable no-console */
'use client';

import { useTranslations } from 'next-intl';
import Script from 'next/script';
import { useEffect, useState } from 'react';

import { Button } from '@/components/ui/button';
import { envs } from '@/envs';

type IWhatsApp = {
  wabaId: string;
  phoneNumberId: string;
};

type IWabEmbeddedSignUpButtonProps = {
  className?: string;
  features: string[];
  onSignUp: (
    params: IFbLoginResponse & { wabaId: string; phoneNumberId: string },
  ) => void;
  onError: (params: IFbLoginResponse) => void;
};

export function WabEmbeddedSignUpButton({
  onError,
  onSignUp,
  features,
  ...rest
}: IWabEmbeddedSignUpButtonProps) {
  const t = useTranslations('Common');

  const [scriptHasLoaded, setScriptHasLoaded] = useState(false);
  const [fbResponse, setFbResponse] = useState<IFbLoginResponse>();
  const [whatsApp, setWhatsApp] = useState<IWhatsApp>();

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

  function launchWhatsAppSignUp() {
    FB.login(
      response => {
        console.log(response);

        if (response.authResponse) {
          setFbResponse(response);
        } else {
          onError(response);
        }
      },
      {
        config_id: envs.NEXT_PUBLIC_META_WA_EMBEDDED_SIGNUP_CONFIG_ID,
        response_type: 'code',
        override_default_response_type: true,
        extras: {
          features: features.map(feature => ({ name: feature })),
          sessionInfoVersion: '3',
        },
      },
    );
  }

  useEffect(() => {
    if (fbResponse && whatsApp) {
      onSignUp({ ...fbResponse, ...whatsApp });
    }
  }, [fbResponse, whatsApp]);

  useEffect(() => {
    function onMessage(event: MessageEvent<any>) {
      if (
        event.origin !== 'https://www.facebook.com' &&
        event.origin !== 'https://web.facebook.com'
      ) {
        return;
      }

      try {
        const data = JSON.parse(event.data);

        if (data.type === 'WA_EMBEDDED_SIGNUP') {
          console.log('message event: ', data);
          const { waba_id, phone_number_id } = data.data;
          setWhatsApp({ wabaId: waba_id, phoneNumberId: phone_number_id });
        }
      } catch {
        console.log('message event error: ', event.data);
      }
    }

    window.addEventListener('message', onMessage);

    return () => {
      window.removeEventListener('message', onMessage);
    };
  }, []);

  return (
    <>
      <Button
        type="button"
        onClick={launchWhatsAppSignUp}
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
