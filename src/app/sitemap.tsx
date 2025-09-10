import { MetadataRoute } from 'next';

import { envs } from '@/envs';

export default function sitemap(): MetadataRoute.Sitemap {
  const appURL = envs.NEXT_PUBLIC_APP_URL;

  return [
    {
      url: `${appURL}`,
      lastModified: new Date(),
    },
    {
      url: `${appURL}/login`,
      lastModified: new Date(),
    },
    {
      url: `${appURL}/register`,
      lastModified: new Date(),
    },
    {
      url: `${appURL}/forgot-password`,
      lastModified: new Date(),
    },
  ];
}
