import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { ArrowLeft, ArrowRight, Calendar, Clock, MapPin, Users } from 'lucide-react';
import { Link } from '@/i18n/routing';
import { Button } from '@/components/ui/button';
import CTABanner from '@/components/shared/CTABanner';
import JsonLd from '@/components/shared/JsonLd';
import prisma from '@/lib/prisma';
import {
  buildBreadcrumbJsonLd,
  buildPageMetadata,
  buildSingleEventJsonLd,
  localizedUrl,
  truncateDescription,
} from '@/lib/seo';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  const event = await prisma.event.findUnique({ where: { id } });

  if (!event) {
    return {
      title:
        locale === 'fr'
          ? 'Événement introuvable — The Village Art Studio'
          : 'Event Not Found — The Village Art Studio',
      robots: { index: false, follow: false },
    };
  }

  const isFr = locale === 'fr';
  const title = (isFr && event.titleFr ? event.titleFr : event.titleEn).trim();
  const description = (isFr && event.descriptionFr ? event.descriptionFr : event.descriptionEn).trim();

  return buildPageMetadata({
    locale,
    path: `/workshops/${event.id}`,
    title: `${title} — The Village Art Studio`,
    description: truncateDescription(
      description ||
        (isFr
          ? `Participez à ${title}, une expérience créative intime organisée par The Village Art Studio à Toronto.`
          : `Join ${title}, an intimate creative experience hosted by The Village Art Studio in Toronto.`)
    ),
    image: event.imageUrl || '/la_gloria_interior.jpeg',
    imageAlt: title,
    type: 'article',
  });
}

export default async function WorkshopDetailPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  const isFr = locale === 'fr';
  const [event, t, navT] = await Promise.all([
    prisma.event.findUnique({ where: { id } }),
    getTranslations({ locale, namespace: 'Pages.Workshops' }),
    getTranslations({ locale, namespace: 'Navigation' }),
  ]);

  if (!event) {
    notFound();
  }

  const title = isFr && event.titleFr ? event.titleFr : event.titleEn;
  const description = isFr && event.descriptionFr ? event.descriptionFr : event.descriptionEn;
  const dateLabel = isFr ? event.dateFr || event.locationFr : event.dateEn || event.locationEn;
  const location = isFr ? event.locationFr || event.locationEn : event.locationEn;
  const duration = isFr ? event.durationFr || event.durationEn : event.durationEn;
  const capacity = isFr ? event.capacityFr || event.capacityEn : event.capacityEn;

  return (
    <main className="pt-32 lg:pt-40 pb-24">
      <JsonLd
        data={[
          buildBreadcrumbJsonLd([
            { name: navT('home'), url: localizedUrl(locale) },
            { name: navT('workshops'), url: localizedUrl(locale, '/workshops') },
            { name: title, url: localizedUrl(locale, `/workshops/${event.id}`) },
          ]),
          buildSingleEventJsonLd(locale, {
            id: event.id,
            title,
            description,
            location,
            eventDate: event.eventDate,
            imageUrl: event.imageUrl,
            link: event.link,
            createdAt: event.createdAt,
          }),
        ]}
      />

      <div className="container mx-auto px-6 max-w-6xl relative z-10">
        <div className="mb-10">
          <Link
            href="/workshops"
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors"
          >
            <ArrowLeft size={16} />
            {isFr ? 'Retour aux Ateliers' : 'Back to Experiences'}
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-start mb-16">
          <div className="relative aspect-square rounded-[2.5rem] overflow-hidden shadow-2xl bg-muted border border-border/50">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={event.imageUrl || '/la_gloria_interior.jpeg'}
              alt={title}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="flex flex-col">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-[10px] font-bold uppercase tracking-widest mb-6 self-start">
              <Calendar size={12} />
              {dateLabel}
            </div>

            <h1 className="text-4xl lg:text-6xl font-extrabold tracking-tight mb-8 leading-[1.08]">
              {title}
            </h1>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
              <div className="flex items-center gap-3 p-4 rounded-2xl bg-card/60 border border-border/50">
                <MapPin size={18} className="text-primary shrink-0" />
                <span className="text-sm font-medium text-foreground">{location}</span>
              </div>
              <div className="flex items-center gap-3 p-4 rounded-2xl bg-card/60 border border-border/50">
                <Clock size={18} className="text-primary shrink-0" />
                <span className="text-sm font-medium text-foreground">{duration}</span>
              </div>
              <div className="flex items-center gap-3 p-4 rounded-2xl bg-card/60 border border-border/50 sm:col-span-2">
                <Users size={18} className="text-primary shrink-0" />
                <span className="text-sm font-medium text-foreground">{capacity}</span>
              </div>
            </div>

            <p className="text-lg text-muted-foreground leading-relaxed whitespace-pre-line mb-10">
              {description}
            </p>

            <div className="flex flex-wrap gap-4">
              {event.link ? (
                <Button
                  asChild
                  size="lg"
                  className="rounded-full px-10 bg-primary hover:bg-primary/90 text-white"
                >
                  <a href={event.link} target="_blank" rel="noopener noreferrer">
                    {t('experiences.cta')}
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </a>
                </Button>
              ) : (
                <Button
                  asChild
                  size="lg"
                  className="rounded-full px-10 bg-primary hover:bg-primary/90 text-white"
                >
                  <Link href="/contact">
                    {isFr ? 'Nous contacter pour réserver' : 'Inquire to Join'}
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      <CTABanner
        eyebrow={t('cta.eyebrow')}
        headline={t('cta.headline')}
        body={t('cta.body')}
        primaryCta={{ label: t('cta.primary'), href: '/contact' }}
        secondaryCta={{ label: t('cta.secondary'), href: '/showcase' }}
        theme="muted"
      />
    </main>
  );
}
