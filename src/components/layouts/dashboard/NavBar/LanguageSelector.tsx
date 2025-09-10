'use client';

import { setCookie } from 'cookies-next/client';
import { Check, Languages } from 'lucide-react';
import { useLocale } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { ButtonIcon } from '@/components/ui/button-icon';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { supportedLanguages } from '@/constants/supportedLanguages';

export function LanguageSelector() {
  const locale = useLocale();
  const [toggleOpen, setToggleOpen] = useState(false);
  const router = useRouter();

  function handleChangeLanguage(code: string) {
    setCookie('c2dbr.locale', code);
    setToggleOpen(false);
    router.refresh();
  }

  return (
    <DropdownMenu open={toggleOpen} onOpenChange={setToggleOpen}>
      <DropdownMenuTrigger asChild>
        <ButtonIcon variant="ghost">
          <Languages />
        </ButtonIcon>
      </DropdownMenuTrigger>

      <DropdownMenuContent className="mr-8">
        <DropdownMenuGroup>
          {supportedLanguages.available.map(language => (
            <DropdownMenuItem
              key={language.code}
              onClick={() => handleChangeLanguage(language.code)}
            >
              {language.code === locale && <Check />}
              {language.title}
              <DropdownMenuShortcut>{language.brand}</DropdownMenuShortcut>
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
