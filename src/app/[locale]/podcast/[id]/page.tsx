import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { ArrowLeft, ArrowRight, Mic, User } from 'lucide-react';
import { Link } from '@/i18n/routing';
import { Button } from '@/components/ui/button';
import CTABanner from '@/components/shared/CTABanner';
import JsonLd from '@/components/shared/JsonLd';
import prisma from '@/lib/prisma';
import {
  buildBreadcrumbJsonLd,
  buildPageMetadata,
  buildPodcastEpisodeJsonLd,
  localizedUrl,
  truncateDescription,
} from '@/lib/seo';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  const episode = await prisma.podcast.findUnique({ where: { id } });

  if (!episode) {
    return {
      title:
        locale === 'fr'
          ? 'Épisode introuvable — The Village Art Studio'
          : 'Episode Not Found — The Village Art Studio',
      robots: { index: false, follow: false },
    };
  }

  const isFr = locale === 'fr';
  const title = (isFr && episode.titleFr ? episode.titleFr : episode.titleEn).trim();
  const description = (isFr && episode.descriptionFr ? episode.descriptionFr : episode.descriptionEn).trim();
  const cover =
    episode.imageUrl || `https://img.youtube.com/vi/${episode.youtubeId}/maxresdefault.jpg`;

  return buildPageMetadata({
    locale,
    path: `/podcast/${episode.id}`,
    title: `${title} — Muse & Medium | The Village Art Studio`,
    description: truncateDescription(
      description ||
        (isFr
          ? `Écoutez ${episode.artist} sur le balado Muse & Medium de The Village Art Studio.`
          : `Listen to ${episode.artist} on Muse & Medium, The Village Art Studio's podcast in Toronto.`)
    ),
    image: cover,
    imageAlt: `${title} — ${episode.artist}`,
    type: 'article',
  });
}

export default async function PodcastEpisodePage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  const isFr = locale === 'fr';
  const [episode, t, navT] = await Promise.all([
    prisma.podcast.findUnique({ where: { id } }),
    getTranslations({ locale, namespace: 'Pages.Podcast' }),
    getTranslations({ locale, namespace: 'Navigation' }),
  ]);

  if (!episode) {
    notFound();
  }

  const title = isFr && episode.titleFr ? episode.titleFr : episode.titleEn;
  const description =
    isFr && episode.descriptionFr ? episode.descriptionFr : episode.descriptionEn;
  const youtubeUrl = `https://www.youtube.com/watch?v=${episode.youtubeId}`;
  const listenUrl = episode.listenUrl || youtubeUrl;

  return (
    <main className="pt-32 lg:pt-40 pb-24">
      <JsonLd
        data={[
          buildBreadcrumbJsonLd([
            { name: navT('home'), url: localizedUrl(locale) },
            { name: navT('podcast'), url: localizedUrl(locale, '/podcast') },
            { name: title, url: localizedUrl(locale, `/podcast/${episode.id}`) },
          ]),
          buildPodcastEpisodeJsonLd(locale, {
            id: episode.id,
            title,
            description,
            artist: episode.artist,
            youtubeId: episode.youtubeId,
            imageUrl: episode.imageUrl,
            listenUrl: episode.listenUrl,
            createdAt: episode.createdAt,
          }),
        ]}
      />

      <div className="container mx-auto px-6 max-w-5xl relative z-10">
        <div className="mb-10">
          <Link
            href="/podcast"
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors"
          >
            <ArrowLeft size={16} />
            {isFr ? 'Retour au Balado' : 'Back to Podcast'}
          </Link>
        </div>

        <div className="flex flex-wrap items-center gap-3 mb-6">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-[10px] font-bold uppercase tracking-widest">
            <Mic size={12} />
            Muse &amp; Medium
          </span>
          {episode.artist && (
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-muted text-foreground text-[10px] font-bold uppercase tracking-widest">
              <User size={12} />
              {episode.artist}
            </span>
          )}
        </div>

        <h1 className="text-4xl lg:text-6xl font-extrabold tracking-tight mb-10 leading-[1.08]">
          {title}
        </h1>

        <div className="relative aspect-video w-full rounded-[2rem] overflow-hidden bg-zinc-900 shadow-2xl mb-12 border border-border/50">
          <iframe
            src={`https://www.youtube.com/embed/${episode.youtubeId}`}
            title={title}
            className="absolute inset-0 w-full h-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>

        <div className="rounded-[2.5rem] bg-card/60 backdrop-blur-xl border border-border/50 p-8 lg:p-12 shadow-xl mb-16">
          <h2 className="text-xl font-bold uppercase tracking-widest text-primary mb-6 text-xs">
            {isFr ? 'À propos de cet épisode' : 'About This Episode'}
          </h2>
          <p className="text-lg text-muted-foreground leading-relaxed whitespace-pre-line mb-10">
            {description}
          </p>
          <div className="flex flex-wrap gap-4">
            <Button
              asChild
              size="lg"
              className="rounded-full px-8 bg-primary hover:bg-primary/90 text-white"
            >
              <a href={listenUrl} target="_blank" rel="noopener noreferrer">
                {t('featured.listenCta')}
                <ArrowRight className="ml-2 h-4 w-4" />
              </a>
            </Button>
            {episode.listenUrl && (
              <Button asChild variant="outline" size="lg" className="rounded-full px-8">
                <a href={youtubeUrl} target="_blank" rel="noopener noreferrer">
                  {isFr ? 'Regarder sur YouTube' : 'Watch on YouTube'}
                </a>
              </Button>
            )}
          </div>
        </div>
      </div>

      <CTABanner
        eyebrow={t('cta.eyebrow')}
        headline={t('cta.headline')}
        body={t('cta.body')}
        primaryCta={{ label: t('cta.primary'), href: '/contact' }}
        secondaryCta={{ label: t('cta.secondary'), href: '/for-artists' }}
      />
    </main>
  );
}
