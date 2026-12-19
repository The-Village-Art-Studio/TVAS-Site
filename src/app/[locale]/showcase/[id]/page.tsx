import {useTranslations} from 'next-intl';
import Image from 'next/image';
import { Link } from '@/i18n/routing';
import { getTranslations } from 'next-intl/server';
import { ArrowLeft, Sparkles, Image as ImageIcon } from 'lucide-react';
import CTABanner from '@/components/shared/CTABanner';
import { notFound } from 'next/navigation';
import VideoCard from '@/components/cards/VideoCard';
import LightboxGallery from '@/components/shared/LightboxGallery';

// Shared type for showcase gallery items
type GalleryItem = {
  type: 'image' | 'video';
  url?: string; // For images
  youtubeId?: string; // For videos
  title: string;
  description?: string;
};

import prisma from '@/lib/prisma';
import JsonLd from '@/components/shared/JsonLd';
import {
  buildBreadcrumbJsonLd,
  buildPageMetadata,
  buildShowcaseJsonLd,
  localizedUrl,
  truncateDescription,
} from '@/lib/seo';

export async function generateMetadata({params}: {params: Promise<{locale: string, id: string}>}) {
  const {locale, id} = await params;
  const showcase = await prisma.showcase.findUnique({
    where: { id }
  });
  
  if (!showcase) {
    return {
      title: locale === 'fr' ? 'Vitrine introuvable — The Village Art Studio' : 'Showcase Not Found — The Village Art Studio',
      robots: { index: false, follow: false },
    };
  }

  const isFr = locale === 'fr';
  const showcaseTitle = (isFr && showcase.titleFr) ? showcase.titleFr : showcase.titleEn;
  const statement = (isFr && showcase.statementFr) ? showcase.statementFr : showcase.statementEn;
  const title = isFr
    ? `${showcase.artistName} — ${showcaseTitle} | Vitrine — The Village Art Studio`
    : `${showcase.artistName} — ${showcaseTitle} | Showcase — The Village Art Studio`;
  const description = truncateDescription(
    statement ||
      (isFr
        ? `Découvrez la vitrine artistique de ${showcase.artistName} sur The Village Art Studio.`
        : `Explore the featured showcase by ${showcase.artistName} at The Village Art Studio in Toronto.`)
  );
  
  return buildPageMetadata({
    locale,
    path: `/showcase/${showcase.id}`,
    title,
    description,
    image: showcase.imageUrl || '/showcase-thumb.png',
    imageAlt: `${showcase.artistName} — ${showcaseTitle}`,
    type: 'article',
  });
}

export default async function ShowcaseDetailsPage({params}: {params: Promise<{locale: string, id: string}>}) {
  const { id, locale } = await params;
  const showcase = await prisma.showcase.findUnique({
    where: { id }
  });
  
  if (!showcase) {
    notFound();
  }

  const [t, navT] = await Promise.all([
    getTranslations({ locale, namespace: 'Pages.Showcase' }),
    getTranslations({ locale, namespace: 'Navigation' }),
  ]);

  const isFr = locale === 'fr';
  const showcaseTitle = (isFr && showcase.titleFr) ? showcase.titleFr : showcase.titleEn;
  const medium = (isFr && showcase.mediumFr) ? showcase.mediumFr : showcase.mediumEn;
  const series = (isFr && showcase.seriesFr) ? showcase.seriesFr : showcase.seriesEn;
  const statement = (isFr && showcase.statementFr) ? showcase.statementFr : showcase.statementEn;

  let parsedGallery = [];
  try {
    parsedGallery = JSON.parse(showcase.galleryItems || '[]');
  } catch(e) {}

  return (
    <main className="pt-32 lg:pt-40 pb-24">
      <JsonLd
        data={[
          buildBreadcrumbJsonLd([
            { name: navT('home'), url: localizedUrl(locale) },
            { name: navT('showcase'), url: localizedUrl(locale, '/showcase') },
            { name: `${showcase.artistName} — ${showcaseTitle}`, url: localizedUrl(locale, `/showcase/${showcase.id}`) },
          ]),
          buildShowcaseJsonLd(locale, {
            id: showcase.id,
            title: showcaseTitle,
            artistName: showcase.artistName,
            medium,
            series,
            statement,
            monthYear: showcase.monthYear,
            imageUrl: showcase.imageUrl,
            createdAt: showcase.createdAt,
          }),
        ]}
      />
      {/* Background Blobs */}
      <div className="absolute top-0 left-0 w-full h-[800px] overflow-hidden pointer-events-none">
        <div className="absolute top-[10%] right-[-10%] w-[40%] h-[50%] bg-primary/10 rounded-full blur-[120px]" />
      </div>

      <div className="container mx-auto px-6 relative z-10">
        <div className="mb-12">
          <Link href="/showcase" className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors">
            <ArrowLeft size={16} />
            Back to Showcase
          </Link>
        </div>

        {/* Artist Header Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 lg:gap-24 mb-32">
          <div className="lg:col-span-5 relative">
            <div className="relative aspect-[4/5] rounded-[3rem] overflow-hidden shadow-2xl border border-border/50">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img 
                src={showcase.imageUrl || '/featured-artist-placeholder.png'} 
                alt={showcase.artistName}
                className="absolute inset-0 w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-7 flex flex-col justify-center">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-[10px] font-bold uppercase tracking-widest mb-6 self-start">
              <Sparkles size={14} />
              {locale === 'fr' ? showcase.mediumFr : showcase.mediumEn}
            </div>
            
            <h1 className="text-5xl lg:text-7xl font-extrabold tracking-tight mb-6">
              {showcase.artistName}
            </h1>
            <p className="text-xl text-primary font-bold tracking-widest uppercase mb-12">
              {locale === 'fr' ? showcase.seriesFr : showcase.seriesEn} &bull; {showcase.monthYear}
            </p>

            <div className="prose prose-lg dark:prose-invert max-w-none">
              <p className="text-xl leading-relaxed text-muted-foreground whitespace-pre-line">
                {locale === 'fr' ? showcase.statementFr : showcase.statementEn}
              </p>
            </div>
          </div>
        </div>

        {/* Gallery Section */}
        <div className="mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-[10px] font-bold uppercase tracking-widest mb-8">
            <ImageIcon size={14} />
            Gallery
          </div>
          <h2 className="text-4xl lg:text-6xl font-extrabold tracking-tight mb-16">
            Featured Artworks
          </h2>

          <LightboxGallery items={parsedGallery} artistName={showcase.artistName} />
        </div>
      </div>

      <CTABanner 
        eyebrow="Collaborate"
        headline="Work With Our Artists"
        body="Interested in commissioning an artist or featuring them in your next project? Get in touch with us."
        primaryCta={{ label: "Partner With Us", href: '/contact' }}
        theme="muted"
      />
    </main>
  );
}
