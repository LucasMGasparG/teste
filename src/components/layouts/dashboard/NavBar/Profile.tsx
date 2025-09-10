'use client';

import { setCookie } from 'cookies-next/client';
import {
  Building,
  Check,
  Computer,
  LogOut,
  Moon,
  Sun,
  User,
} from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useTheme } from 'next-themes';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { supportedLanguages } from '@/constants/supportedLanguages';
import { useAuth } from '@/hooks/useAuth';

export function Profile() {
  const t = useTranslations('ProfileComponent');
  const locale = useLocale();
  const router = useRouter();

  function handleChangeLanguage(code: string) {
    setCookie('c2dbr.locale', code);
    router.refresh();
  }

  const { logout, user } = useAuth();
  const { theme, setTheme } = useTheme();
  const [modalIsOpen, setModalIsOpen] = useState(false);
  const [logoutModalIsOpen, setLogoutModalIsOpen] = useState(false);

  const firstLetter = user?.firstName.charAt(0) ?? '';
  const secondLetter = user?.lastName.charAt(0) ?? '';

  const themeIcons = {
    system: <Computer className="h-4 w-4" />,
    light: <Sun className="h-4 w-4" />,
    dark: <Moon className="h-4 w-4" />,
  };

  useEffect(() => {
    if (logoutModalIsOpen) {
      setModalIsOpen(false);
    }
  }, [logoutModalIsOpen]);

  return (
    <>
      <DropdownMenu open={modalIsOpen} onOpenChange={setModalIsOpen}>
        <DropdownMenuTrigger className="mr-[22px]" asChild>
          <button type="button">
            {user?.image ? (
              <Image
                src={user.image}
                alt={`${user.firstName} ${user.lastName}`}
                width={60}
                height={60}
                className="h-14 w-14 rounded-full object-cover"
                unoptimized
              />
            ) : (
              <div className="bg-primary text-primary-foreground flex h-full w-full items-center justify-center rounded-full">
                {firstLetter + secondLetter}
              </div>
            )}
          </button>
        </DropdownMenuTrigger>

        <DropdownMenuContent className="mr-[22px]">
          <DropdownMenuLabel>{t('account')}</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <Link href="/me/profile">
              <DropdownMenuItem>
                {t('my-profile')}
                <DropdownMenuShortcut>
                  <User />
                </DropdownMenuShortcut>
              </DropdownMenuItem>
            </Link>
            <Link href="/me/company">
              <DropdownMenuItem>
                {t('my-company')}
                <DropdownMenuShortcut>
                  <Building />
                </DropdownMenuShortcut>
              </DropdownMenuItem>
            </Link>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuLabel>{t('settings')}</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuSub>
              <DropdownMenuSubTrigger className="space-x-2">
                <span>{t('languages')}</span>
                <span>
                  {
                    supportedLanguages.available.find(
                      language => language.code === locale,
                    )?.brand
                  }
                </span>
              </DropdownMenuSubTrigger>
              <DropdownMenuPortal>
                <DropdownMenuSubContent>
                  <DropdownMenuGroup>
                    {supportedLanguages.available.map(language => (
                      <DropdownMenuItem
                        key={language.code}
                        disabled={language.code === locale}
                        onClick={() => handleChangeLanguage(language.code)}
                      >
                        {language.code === locale && <Check />}
                        {language.title}
                        <DropdownMenuShortcut>
                          {language.brand}
                        </DropdownMenuShortcut>
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuGroup>
                </DropdownMenuSubContent>
              </DropdownMenuPortal>
            </DropdownMenuSub>
          </DropdownMenuGroup>
          <DropdownMenuGroup>
            <DropdownMenuSub>
              <DropdownMenuSubTrigger className="space-x-2">
                <span>Theme</span>
                {themeIcons[theme as keyof typeof themeIcons]}
              </DropdownMenuSubTrigger>
              <DropdownMenuPortal>
                <DropdownMenuSubContent>
                  <DropdownMenuItem
                    disabled={theme === 'light'}
                    onClick={() => setTheme('light')}
                  >
                    {theme === 'light' && <Check />}
                    Light
                    <DropdownMenuShortcut>
                      <Sun />
                    </DropdownMenuShortcut>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    disabled={theme === 'dark'}
                    onClick={() => setTheme('dark')}
                  >
                    {theme === 'dark' && <Check />}
                    Dark
                    <DropdownMenuShortcut>
                      <Moon />
                    </DropdownMenuShortcut>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    disabled={theme === 'system'}
                    onClick={() => setTheme('system')}
                  >
                    {theme === 'system' && <Check />}
                    System
                    <DropdownMenuShortcut>
                      <Computer />
                    </DropdownMenuShortcut>
                  </DropdownMenuItem>
                </DropdownMenuSubContent>
              </DropdownMenuPortal>
            </DropdownMenuSub>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            variant="destructive"
            onClick={() => setLogoutModalIsOpen(true)}
          >
            {t('logout')}
            <DropdownMenuShortcut>
              <LogOut className="text-destructive" />
            </DropdownMenuShortcut>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <AlertDialog open={logoutModalIsOpen} onOpenChange={setLogoutModalIsOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('logout-modal-title')}</AlertDialogTitle>
            <AlertDialogDescription>
              {t('logout-modal-description')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('cancel')}</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                setLogoutModalIsOpen(false);
                logout({ userAction: true });
              }}
            >
              {t('logout')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
