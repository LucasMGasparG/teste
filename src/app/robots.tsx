import { MetadataRoute } from 'next';

import { envs } from '@/envs';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/chat'],
    },
    sitemap: `${envs.NEXT_PUBLIC_APP_URL}/sitemap.xml`,
  };
}
