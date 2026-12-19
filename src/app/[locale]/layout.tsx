import type { Metadata } from 'next';
import {NextIntlClientProvider} from 'next-intl';
import {getMessages, getTranslations} from 'next-intl/server';
import {notFound} from 'next/navigation';
import {routing} from '@/i18n/routing';
import "./globals.css";
import ClientLayoutWrapper from '@/components/ClientLayoutWrapper';
import JsonLd from '@/components/shared/JsonLd';
import { Analytics } from '@vercel/analytics/next';
import {
  DEFAULT_OG_IMAGE,
  SITE_NAME,
  SITE_URL,
  buildOrganizationJsonLd,
  buildWebSiteJsonLd,
} from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const safeLocale = locale === 'fr' ? 'fr' : 'en';
  const t = await getTranslations({ locale: safeLocale, namespace: 'Meta' });

  return {
    metadataBase: new URL(SITE_URL),
    title: t('title'),
    description: t('description'),
    applicationName: SITE_NAME,
    authors: [{ name: SITE_NAME, url: SITE_URL }],
    creator: SITE_NAME,
    publisher: SITE_NAME,
    category: 'Arts & Culture',
    formatDetection: {
      email: false,
      address: false,
      telephone: false,
    },
    openGraph: {
      type: 'website',
      siteName: SITE_NAME,
      locale: safeLocale === 'fr' ? 'fr_CA' : 'en_CA',
      alternateLocale: [safeLocale === 'fr' ? 'en_CA' : 'fr_CA'],
      images: [
        {
          url: DEFAULT_OG_IMAGE,
          width: 1200,
          height: 630,
          alt: `${SITE_NAME} — Toronto Creative Platform`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      images: [DEFAULT_OG_IMAGE],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
  };
}

export default async function LocaleLayout({
  children,
  params
}: {
  children: React.ReactNode;
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;

  // Ensure that the incoming `locale` is valid
  if (!routing.locales.includes(locale as any)) {
    notFound();
  }

  // Providing all messages to the client
  // side is the easiest way to get started
  const messages = await getMessages();

  return (
    <html lang={locale}>
      <body>
        <JsonLd data={buildOrganizationJsonLd(locale)} />
        <JsonLd data={buildWebSiteJsonLd(locale)} />
        <NextIntlClientProvider messages={messages}>
          <ClientLayoutWrapper>
            {children}
          </ClientLayoutWrapper>
        </NextIntlClientProvider>
        <Analytics />
      </body>
    </html>
  );
}
