import { Analytics } from '@vercel/analytics/react';
import { Metadata, Viewport } from 'next';
import { NextIntlClientProvider } from 'next-intl';
import { getLocale, getMessages, getTranslations } from 'next-intl/server';
import { ThemeProvider } from 'next-themes';
import { ReactNode } from 'react';

import { Toaster } from '@/components/ui/sonner';
import { AuthProvider } from '@/contexts/auth';
import { roboto } from '@/fonts';

import './globals.css';

export const viewport: Viewport = {
  themeColor: '#20639b',
  colorScheme: 'light dark',
};

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('RootLayout');

  return {
    title: t('metadata-title'),
    description: t('metadata-description'),
    applicationName: 'Chat2Desk CRM',
    keywords: [
      'chat2desk',
      'crm',
      'chatbot',
      'instagram',
      'whatsapp',
      'telegram',
      'omnichannel',
      'whatsapp-business',
      'automation',
    ],
  };
}

export default async function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  const locale = await getLocale();

  const messages = await getMessages();

  return (
    <html lang={locale}>
      <body className={`${roboto.className}`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          storageKey="c2dbr.theme"
        >
          <NextIntlClientProvider messages={messages}>
            <AuthProvider>{children}</AuthProvider>

            <Toaster
              position="top-right"
              offset={{ top: 120 }}
              richColors
              closeButton
              expand
            />
          </NextIntlClientProvider>
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  );
}
