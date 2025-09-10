'use client';

import { ChevronDown, EyeOff } from 'lucide-react';
import { useTranslations } from 'next-intl';
import React, { useEffect, useRef } from 'react';

import { Chat2DeskLogo } from '@/components/Chat2DeskLogo';
import { ButtonIcon } from '@/components/ui/button-icon';

import { Dropdown } from './Dropdown';
import { Notifications } from './Notifications';
import { Profile } from './Profile';

type INavBarProps = {
  showMenu: boolean;
  toggleShowMenu: (show: boolean) => void;
};

export function NavBar({ showMenu, toggleShowMenu }: INavBarProps) {
  const t = useTranslations('NavBarComponent');
  const navBarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (navBarRef.current) {
      const event = new Event('toggleshowmenu');

      navBarRef.current.dispatchEvent(event);
    }
  }, [navBarRef, showMenu]);

  return (
    <div
      id="menu-principal"
      data-show-menu={showMenu}
      ref={navBarRef}
      className="dark:border-border border-primary bg-accent dark:bg-card fixed z-50 flex h-[92px] w-full items-center justify-between border-b transition-all duration-500 data-[show-menu=false]:-top-[92px] data-[show-menu=true]:top-0"
    >
      <button
        type="button"
        data-show-menu={showMenu}
        className="dark:border-foreground border-primary bg-accent dark:bg-background absolute top-full left-1/2 hidden h-4 w-28 -translate-x-1/2 items-center justify-center rounded-b-lg border border-t-0 transition-all hover:h-6 data-[show-menu=false]:flex"
        onClick={() => toggleShowMenu(true)}
      >
        <ChevronDown className="text-secondary-foreground text-xs" />
      </button>

      <div className="flex h-full w-[92px] items-center justify-center">
        <Chat2DeskLogo />
      </div>

      <Dropdown />

      <div className="flex items-center gap-6">
        <div className="flex gap-2">
          <div className="relative">
            <ButtonIcon
              type="button"
              variant="ghost"
              onClick={() => toggleShowMenu(false)}
              className="peer before:absolute before:top-full before:right-0 before:hidden before:h-2 before:w-14 data-[toggle-open=true]:before:block"
            >
              <EyeOff />
            </ButtonIcon>

            <span className="p bg-primary dark:bg-secondary dark:before:border-b-border before:border-b-primary text-primary-foreground invisible absolute top-[140%] left-1/2 -translate-x-1/2 rounded-lg px-2 py-1 text-xs whitespace-nowrap opacity-0 transition-all duration-300 peer-hover:visible peer-hover:opacity-100 before:absolute before:bottom-full before:left-1/2 before:-translate-x-1/2 before:border-8 before:border-x-transparent before:border-t-transparent">
              {t('hidden-menu')}
            </span>
          </div>

          <Notifications />
        </div>

        <Profile />
      </div>
    </div>
  );
}
