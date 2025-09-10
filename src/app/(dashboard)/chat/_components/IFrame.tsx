'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';

import { Loading } from '@/components/Loading';
import { useAuth } from '@/hooks/useAuth';

export default function IFrame() {
  const t = useTranslations('ChatPage');
  const locale = useLocale();
  const params = useSearchParams();

  const dialogId = params.get('dialogId');

  const { authKey } = useAuth();
  const [hasLoaded, setHasLoaded] = useState(false);
  const [iframeBaseURL, setIframeBaseURL] = useState(
    'https://app.chat2desk.com.br',
  );
  const [showMenu, setShowMenu] = useState(true);

  useEffect(() => {
    const iFrame = document.getElementsByTagName('iframe')[0];
    const navBar = document.getElementById('menu-principal');

    const onLoad = () => {
      setHasLoaded(true);

      const currentUrl = iFrame.contentWindow?.location.href;

      if (currentUrl) {
        setIframeBaseURL(currentUrl);
      }
    };

    const onToggleShowMenu = () => {
      setShowMenu(currentValue => !currentValue);
    };

    iFrame.addEventListener('load', onLoad);
    navBar?.addEventListener('toggleshowmenu', onToggleShowMenu);

    return () => {
      iFrame.removeEventListener('load', onLoad);
      navBar?.removeEventListener('toggleshowmenu', onToggleShowMenu);
    };
  }, []);

  useEffect(() => {
    if (hasLoaded && dialogId) {
      const iFrame = document.getElementsByTagName('iframe')[0];

      iFrame.setAttribute(
        'src',
        `https://app.chat2desk.com.br/chat/my${
          dialogId ? `?dialogID=${dialogId}` : ''
        }`,
      );
    }
  }, [hasLoaded, dialogId]);

  return (
    <div
      data-show-menu={showMenu}
      className="relative h-screen w-full data-[show-menu=true]:h-[calc(100vh-92px)]"
    >
      <iframe
        data-has-loaded={hasLoaded}
        className="hidden h-full w-full data-[has-loaded=true]:block"
        src={`https://app.chat2desk.com.br?auth_key=${authKey}.user&language=${
          locale.split('-')[0]
        }&dialogID=${dialogId ?? ''}`}
        title={t('iframe-title')}
        allow="microphone;"
      />

      {iframeBaseURL.startsWith('https://app.chat2desk.com.br') && (
        <div
          data-has-loaded={hasLoaded}
          className="bg-blue-light absolute top-5 left-0 hidden h-[74px] w-[94px] flex-col items-center justify-end data-[has-loaded=true]:flex"
        />
      )}

      {!hasLoaded && <Loading heightFull />}
    </div>
  );
}
