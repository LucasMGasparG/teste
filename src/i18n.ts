'server only';

import { getRequestConfig } from 'next-intl/server';
import { cookies as NextCookies } from 'next/headers';

export default getRequestConfig(async () => {
  const cookies = await NextCookies();

  const cookiesLocale = cookies.get('c2dbr.locale');

  const locale = cookiesLocale?.value ?? 'pt-BR';

  return {
    locale,
    messages: (await import(`../public/translations/${locale}.json`)).default,
  };
});
