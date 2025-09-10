/* eslint-disable @typescript-eslint/require-await */
import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./src/i18n.ts');

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: '/',
        destination: '/login',
        permanent: true,
      },
    ];
  },
  images: {
    remotePatterns: [
      { hostname: 'storage.chat24.io', protocol: 'https' },
      { hostname: 'pps.whatsapp.net', protocol: 'https' },
    ],
  },
};

export default withNextIntl(nextConfig);
