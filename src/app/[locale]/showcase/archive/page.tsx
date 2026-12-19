import PageHero from '@/components/shared/PageHero';
import ShowcaseCard from '@/components/cards/ShowcaseCard';
import CTABanner from '@/components/shared/CTABanner';
import JsonLd from '@/components/shared/JsonLd';
import { Link } from '@/i18n/routing';
import prisma from '@/lib/prisma';
import { getTranslations } from 'next-intl/server';
import { ArrowLeft, Palette } from 'lucide-react';
import { buildBreadcrumbJsonLd, buildPageMetadata, localizedUrl } from '@/lib/seo';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const isFr = locale === 'fr';
  return buildPageMetadata({
    locale,
    path: '/showcase/archive',
    title: isFr
      ? 'Archives des Vitrines — The Village Art Studio'
      : 'Showcase Archive — The Village Art Studio',
    description: isFr
      ? 'Parcourez toutes les vitrines mensuelles et les artistes mis en vedette par The Village Art Studio à Toronto.'
      : 'Browse every monthly artist showcase and featured creator presented by The Village Art Studio in Toronto.',
    image: '/showcase-thumb.png',
    imageAlt: 'The Village Art Studio Showcase Archive',
  });
}

export default async function ShowcaseArchivePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const isFr = locale === 'fr';
  const [t, navT, showcases] = await Promise.all([
    getTranslations({ locale, namespace: 'Pages.Showcase' }),
    getTranslations({ locale, namespace: 'Navigation' }),
    prisma.showcase.findMany({ orderBy: { createdAt: 'desc' } }),
  ]);

  return (
    <main>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: navT('home'), url: localizedUrl(locale) },
          { name: navT('showcase'), url: localizedUrl(locale, '/showcase') },
          {
            name: isFr ? 'Archives' : 'Archive',
            url: localizedUrl(locale, '/showcase/archive'),
          },
        ])}
      />

      <PageHero
        eyebrow={t('past.eyebrow')}
        headline={isFr ? 'Toutes les Vitrines' : 'Full Showcase Archive'}
        lead={
          isFr
            ? 'Chaque artiste local mis en lumière dans nos vitrines mensuelles à Toronto.'
            : 'Every local Toronto artist spotlighted in our monthly showcase series.'
        }
      />

      <section className="py-16 lg:py-24 relative overflow-hidden">
        <div className="container mx-auto px-6 lg:px-12 relative z-10">
          <div className="mb-12">
            <Link
              href="/showcase"
              className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors"
            >
              <ArrowLeft size={16} />
              {isFr ? 'Retour aux Vitrines' : 'Back to Showcase'}
            </Link>
          </div>

          {showcases.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
              {showcases.map((showcase) => (
                <Link key={showcase.id} href={`/showcase/${showcase.id}`}>
                  <ShowcaseCard
                    month={showcase.monthYear}
                    artist={showcase.artistName}
                    medium={isFr ? showcase.mediumFr || showcase.mediumEn : showcase.mediumEn}
                    series={isFr ? showcase.seriesFr || showcase.seriesEn : showcase.seriesEn}
                    imageUrl={showcase.imageUrl || undefined}
                  />
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-24 text-muted-foreground">
              <Palette size={48} className="mx-auto mb-4 opacity-30" />
              <p className="text-lg font-medium">
                {isFr ? 'Aucune vitrine trouvée.' : 'No showcases found yet.'}
              </p>
            </div>
          )}
        </div>
      </section>

      <CTABanner
        eyebrow={t('cta.eyebrow')}
        headline={t('cta.headline')}
        body={t('cta.body')}
        primaryCta={{ label: t('cta.primary'), href: '/contact' }}
        secondaryCta={{ label: t('cta.secondary'), href: '/for-artists' }}
        theme="dark"
      />
    </main>
  );
}
