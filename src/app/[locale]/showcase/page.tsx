import PageHero from '@/components/shared/PageHero';
import ShowcaseCard from '@/components/cards/ShowcaseCard';
import CTABanner from '@/components/shared/CTABanner';
import {getTranslations} from 'next-intl/server';
import { Sparkles, Palette, ArrowRight, Lightbulb, Grid } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/routing';
import prisma from '@/lib/prisma';
import JsonLd from '@/components/shared/JsonLd';
import { buildBreadcrumbJsonLd, buildPageMetadata, localizedUrl } from '@/lib/seo';

export async function generateMetadata({params}: {params: Promise<{locale: string}>}) {
  const {locale} = await params;
  const t = await getTranslations({locale, namespace: 'Pages.Showcase.meta'});
  return buildPageMetadata({
    locale,
    path: '/showcase',
    title: t('title'),
    description: t('description'),
    image: '/showcase-thumb.png',
    imageAlt: 'Monthly Artist Showcase by The Village Art Studio',
  });
}

export default async function ShowcasePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const [t, navT] = await Promise.all([
    getTranslations({ locale, namespace: 'Pages.Showcase' }),
    getTranslations({ locale, namespace: 'Navigation' }),
  ]);
  
  // Fetch from DB
  const allShowcases = await prisma.showcase.findMany({
    orderBy: { createdAt: 'desc' }
  });

  const featuredShowcase = allShowcases.length > 0 ? allShowcases[0] : null;
  const pastShowcases = allShowcases.slice(1);

  return (
    <main>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: navT('home'), url: localizedUrl(locale) },
          { name: navT('showcase'), url: localizedUrl(locale, '/showcase') },
        ])}
      />
      <PageHero 
        eyebrow={t('hero.eyebrow')}
        headline={t('hero.headline')}
        lead={t('hero.lead')}
      />

      <section className="py-16 lg:py-24 relative overflow-hidden">
        <div className="container mx-auto px-6 lg:px-12 relative z-10">
          {/* Current Featured Artist */}
          <div className="mb-24">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-[10px] font-bold uppercase tracking-widest mb-12 animate-in fade-in slide-in-from-bottom-4 duration-1000">
              <Sparkles size={14} />
              {t('current.eyebrow')}
            </div>
            
            <div className="group relative grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center p-6 lg:p-12 rounded-[2.5rem] bg-card/50 backdrop-blur-xl border border-border/50 shadow-2xl overflow-hidden animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-200 max-w-6xl mx-auto">
              {/* Background Blob */}
              <div className="absolute top-0 right-0 w-[50%] h-[50%] bg-primary/10 rounded-full blur-[100px] pointer-events-none" />
              
              <div className="relative aspect-square rounded-[2rem] overflow-hidden shadow-2xl z-10">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img 
                  src={featuredShowcase?.imageUrl || '/featured-artist-placeholder.png'} 
                  alt={featuredShowcase?.artistName || 'Featured Artist'} 
                  className="absolute inset-0 w-full h-full object-cover" 
                />
              </div>

              <div className="relative z-10">
                <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-[0.2em] mb-6">
                  {locale === 'fr' ? (featuredShowcase?.seriesFr || featuredShowcase?.seriesEn) : featuredShowcase?.seriesEn} &bull; {featuredShowcase?.monthYear}
                </div>
                <h2 className="text-3xl lg:text-5xl font-extrabold tracking-tight mb-6 leading-[1.1]">
                  {featuredShowcase ? featuredShowcase.artistName : 'Featured Artist Name'}
                </h2>
                <h3 className="text-xl lg:text-2xl font-black text-primary uppercase tracking-tight mb-6 leading-[1.1]">
                  {locale === 'fr' ? (featuredShowcase?.titleFr || featuredShowcase?.titleEn) : featuredShowcase?.titleEn || 'Showcase Title'}
                </h3>
                <p className="text-base text-muted-foreground/80 leading-relaxed mb-8 line-clamp-5 whitespace-pre-line">
                  {(locale === 'fr' ? (featuredShowcase?.statementFr || featuredShowcase?.statementEn) : featuredShowcase?.statementEn) || "A detailed exploration of this month's featured artist, their creative process, and the specific series being showcased at The Village Art Studio."}
                </p>
                {featuredShowcase && (
                  <Button asChild size="lg" className="h-14 px-8 text-base font-bold rounded-2xl bg-primary hover:bg-primary/90 text-white shadow-xl shadow-primary/20 group transition-all duration-500">
                    <Link href={`/showcase/${featuredShowcase.id}`}>
                      Learn More
                      <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                    </Link>
                  </Button>
                )}
              </div>
            </div>
          </div>

          <div className="mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-[10px] font-bold uppercase tracking-widest mb-8">
              <Palette size={14} />
              {t('past.eyebrow')}
            </div>
            <h2 className="text-4xl lg:text-6xl font-extrabold tracking-tight mb-8">
              {t('past.headline')}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {pastShowcases.map((showcase, index) => (
              <div 
                key={showcase.id}
                className="animate-in fade-in slide-in-from-bottom-8 duration-1000"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <Link href={`/showcase/${showcase.id}`}>
                  <ShowcaseCard 
                    month={showcase.monthYear}
                    artist={showcase.artistName}
                    medium={locale === 'fr' ? (showcase.mediumFr || showcase.mediumEn) : showcase.mediumEn}
                    series={locale === 'fr' ? (showcase.seriesFr || showcase.seriesEn) : showcase.seriesEn}
                    imageUrl={showcase.imageUrl || undefined}
                  />
                </Link>
              </div>
            ))}
            
            {/* View All Card */}
            <div 
              className="animate-in fade-in slide-in-from-bottom-8 duration-1000 h-full"
              style={{ animationDelay: `${pastShowcases.length * 100}ms` }}
            >
              <Link 
                href="/showcase/archive"
                className="group relative flex flex-col items-center justify-center h-full min-h-[300px] rounded-[3rem] bg-card/30 backdrop-blur-xl border-2 border-dashed border-border hover:border-primary hover:bg-card/80 transition-all duration-500"
              >
                <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center text-primary mb-6 group-hover:scale-110 group-hover:bg-primary group-hover:text-white transition-all duration-500">
                  <Grid size={32} />
                </div>
                <h3 className="text-xl font-bold group-hover:text-primary transition-colors">
                  View Full Showcase
                </h3>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="py-24 lg:py-40 bg-muted/30 relative overflow-hidden border-t border-border">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full pointer-events-none">
          <div className="absolute top-0 left-0 w-[50%] h-[50%] bg-primary/5 rounded-full blur-[120px]" />
        </div>
        
        <div className="container mx-auto px-6 relative z-10 text-center max-w-4xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-[10px] font-bold uppercase tracking-widest mb-8">
            <Lightbulb size={14} />
            {t('concept.eyebrow')}
          </div>
          <h2 className="text-4xl lg:text-6xl font-extrabold tracking-tight mb-10 leading-tight">
            {t('concept.headline')}
          </h2>
          <p className="text-xl lg:text-2xl text-muted-foreground/80 leading-relaxed font-medium">
            {t('concept.body')}
          </p>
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
