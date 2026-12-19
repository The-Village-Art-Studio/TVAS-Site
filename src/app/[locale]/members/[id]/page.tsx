import { Link } from '@/i18n/routing';
import { getTranslations } from 'next-intl/server';
import { ArrowLeft, Globe, Camera, Palette, Box, Cpu, Music, PenTool } from 'lucide-react';
import { ArtistType } from '@/components/cards/ArtistMemberCard';
import CTABanner from '@/components/shared/CTABanner';
import { notFound } from 'next/navigation';
import prisma from '@/lib/prisma';
import { AppleMusicIcon, FacebookIcon, SpotifyIcon, TidalIcon, YouTubeMusicIcon } from '@/components/icons/StreamingPlatformIcons';
import JsonLd from '@/components/shared/JsonLd';
import {
  buildBreadcrumbJsonLd,
  buildMemberJsonLd,
  buildPageMetadata,
  localizedUrl,
  truncateDescription,
  type MemberSocialLinks,
} from '@/lib/seo';

const TypeIcon = ({ type, size = 14 }: { type: ArtistType; size?: number }) => {
  switch (type) {
    case 'painter':      return <Palette size={size} />;
    case 'photographer': return <Camera size={size} />;
    case 'sculptor':     return <Box size={size} />;
    case 'digital':      return <Cpu size={size} />;
    case 'musician':     return <Music size={size} />;
    case 'writer':       return <PenTool size={size} />;
    default:             return <Palette size={size} />;
  }
};

async function getMember(id: string, previewToken?: string) {
  try {
    return await prisma.member.findFirst({
      where: {
        id,
        OR: [
          { isPublished: true },
          ...(previewToken ? [{ previewToken }] : []),
        ],
      },
    });
  } catch {
    return null;
  }
}

export async function generateMetadata({ params, searchParams }: { params: Promise<{ locale: string; id: string }>; searchParams: Promise<{ preview?: string }> }) {
  const { locale, id } = await params;
  const { preview } = await searchParams;
  const [member, t] = await Promise.all([
    getMember(id, preview),
    getTranslations({ locale, namespace: 'Pages.Members' }),
  ]);
  if (!member) {
    return {
      title: locale === 'fr' ? 'Artiste introuvable — The Village Art Studio' : 'Artist Not Found — The Village Art Studio',
      robots: { index: false, follow: false },
    };
  }
  const statement = locale === 'fr' && member.statementFr ? member.statementFr : member.statementEn;
  const roleLabel = t(`list.types.${member.type}`);
  const title = `${member.name} (${roleLabel}) — The Village Art Studio`;
  const description = truncateDescription(
    statement ||
      (locale === 'fr'
        ? `Découvrez le profil de ${member.name}, ${roleLabel}, sur The Village Art Studio.`
        : `Discover ${member.name}, ${roleLabel} at The Village Art Studio in Toronto.`)
  );
  return buildPageMetadata({
    locale,
    path: `/members/${member.id}`,
    title,
    description,
    image: member.imageUrl,
    imageAlt: `${member.name} — ${roleLabel}`,
    type: 'profile',
    robots: member.isPublished ? undefined : { index: false, follow: false },
  });
}

export default async function ArtistProfilePage({ params, searchParams }: { params: Promise<{ locale: string; id: string }>; searchParams: Promise<{ preview?: string }> }) {
  const { id, locale } = await params;
  const { preview } = await searchParams;
  const [member, t, navT] = await Promise.all([
    getMember(id, preview),
    getTranslations({ locale, namespace: 'Pages.Members' }),
    getTranslations({ locale, namespace: 'Navigation' }),
  ]);

  if (!member) notFound();

  // Parse social links JSON
  let socialLinks: MemberSocialLinks = {};
  try {
    socialLinks = member.socialLinks ? JSON.parse(member.socialLinks) : {};
  } catch { /* ignore */ }

  // Use real statement based on locale, fallback to English
  const statement = locale === 'fr' && member.statementFr ? member.statementFr : member.statementEn;
  const roleLabel = t(`list.types.${member.type}`);

  return (
    <main className="pt-32 lg:pt-40 pb-24">
      <JsonLd
        data={[
          buildBreadcrumbJsonLd([
            { name: navT('home'), url: localizedUrl(locale) },
            { name: navT('members'), url: localizedUrl(locale, '/members') },
            { name: member.name, url: localizedUrl(locale, `/members/${member.id}`) },
          ]),
          buildMemberJsonLd(locale, {
            id: member.id,
            name: member.name,
            roleLabel,
            statement,
            imageUrl: member.imageUrl,
            socialLinks,
          }),
        ]}
      />
      {!member.isPublished && (
        <div className="fixed top-0 inset-x-0 z-[100] bg-amber-400 px-4 py-2 text-center text-xs font-black uppercase tracking-widest text-amber-950">
          Draft preview — this profile is not published
        </div>
      )}
      {/* Background Blobs */}
      <div className="absolute top-0 left-0 w-full h-[800px] overflow-hidden pointer-events-none">
        <div className="absolute top-[10%] right-[-10%] w-[40%] h-[50%] bg-primary/10 rounded-full blur-[120px]" />
        <div className="absolute top-[30%] left-[-10%] w-[50%] h-[40%] bg-primary/5 rounded-full blur-[100px]" />
      </div>

      <div className="container mx-auto px-6 relative z-10">
        <div className="mb-12">
          <Link href="/members" className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors">
            <ArrowLeft size={16} />
            Back to Directory
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 lg:gap-24 mb-32">
          {/* Left Column: Image */}
          <div className="lg:col-span-5 relative">
            <div className="sticky top-40">
              <div className="relative aspect-square rounded-[3rem] overflow-hidden shadow-2xl border border-border/50">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={member.imageUrl}
                  alt={member.name}
                  className="absolute inset-0 w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* Right Column: Details */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-[10px] font-bold uppercase tracking-widest mb-6 self-start">
              <TypeIcon type={member.type as ArtistType} size={14} />
              {t(`list.types.${member.type}`)}
            </div>

            <h1 className="text-5xl lg:text-7xl font-extrabold tracking-tight mb-12">
              {member.name}
            </h1>

            <div className="prose prose-lg dark:prose-invert max-w-none mb-16">
              <p className="text-xl leading-relaxed text-muted-foreground whitespace-pre-line">
                {statement}
              </p>
            </div>

            {/* Social Links */}
            {(socialLinks.website || socialLinks.facebook || socialLinks.instagram || socialLinks.twitter || socialLinks.tiktok || socialLinks.spotify || socialLinks.appleMusic || socialLinks.youtubeMusic || socialLinks.tidal) && (
              <div className="pt-12 border-t border-border/50">
                <h3 className="text-sm font-bold uppercase tracking-widest text-muted-foreground/60 mb-6">
                  Connect &amp; Explore
                </h3>
                <div className="flex flex-wrap gap-6">
                  {socialLinks.website && (
                    <a
                      href={socialLinks.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Portfolio Website"
                      className="w-14 h-14 rounded-full bg-card/50 backdrop-blur-xl border border-border/50 flex items-center justify-center text-foreground hover:bg-primary hover:text-white hover:border-primary transition-all duration-300 shadow-lg hover:shadow-primary/20 hover:-translate-y-1"
                    >
                      <Globe size={22} />
                    </a>
                  )}
                  {socialLinks.facebook && (
                    <a href={socialLinks.facebook} target="_blank" rel="noopener noreferrer" title="Facebook" aria-label="View on Facebook" className="w-14 h-14 rounded-full bg-card/50 backdrop-blur-xl border border-border/50 flex items-center justify-center text-foreground hover:bg-[#1877F2] hover:text-white hover:border-[#1877F2] transition-all duration-300 shadow-lg hover:-translate-y-1">
                      <FacebookIcon size={23} />
                    </a>
                  )}
                  {socialLinks.instagram && (
                    <a
                      href={`https://instagram.com/${socialLinks.instagram.replace('@', '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Instagram"
                      className="w-14 h-14 rounded-full bg-card/50 backdrop-blur-xl border border-border/50 flex items-center justify-center text-foreground hover:bg-[radial-gradient(circle_at_30%_107%,#fdf497_0%,#fdf497_5%,#fd5949_45%,#d6249f_60%,#285AEB_90%)] hover:text-white hover:border-[#d6249f] transition-all duration-300 shadow-lg hover:shadow-[0_8px_24px_rgba(214,36,159,0.35)] hover:-translate-y-1"
                    >
                      {/* Instagram SVG */}
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
                        <circle cx="12" cy="12" r="4"/>
                        <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/>
                      </svg>
                    </a>
                  )}
                  {socialLinks.twitter && (
                    <a
                      href={`https://x.com/${socialLinks.twitter.replace('@', '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="X / Twitter"
                      className="w-14 h-14 rounded-full bg-card/50 backdrop-blur-xl border border-border/50 flex items-center justify-center text-foreground hover:bg-primary hover:text-white hover:border-primary transition-all duration-300 shadow-lg hover:shadow-primary/20 hover:-translate-y-1"
                    >
                      {/* X (Twitter) SVG */}
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.746l7.73-8.835L1.254 2.25H8.08l4.263 5.632 5.9-5.632Zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                      </svg>
                    </a>
                  )}
                  {socialLinks.tiktok && (
                    <a
                      href={`https://tiktok.com/@${socialLinks.tiktok.replace('@', '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="TikTok"
                      className="w-14 h-14 rounded-full bg-card/50 backdrop-blur-xl border border-border/50 flex items-center justify-center text-foreground hover:bg-black hover:text-white hover:border-black transition-all duration-300 shadow-lg hover:shadow-[-4px_3px_0_#25F4EE,4px_-3px_0_#FE2C55] hover:-translate-y-1"
                    >
                      {/* TikTok SVG */}
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.27 6.27 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.69a8.18 8.18 0 0 0 4.78 1.52V6.76a4.85 4.85 0 0 1-1.01-.07z"/>
                      </svg>
                    </a>
                  )}
                  {socialLinks.spotify && (
                    <a href={socialLinks.spotify} target="_blank" rel="noopener noreferrer" title="Spotify" aria-label="Listen on Spotify" className="w-14 h-14 rounded-full bg-card/50 backdrop-blur-xl border border-border/50 flex items-center justify-center text-foreground hover:bg-[#1DB954] hover:text-white hover:border-[#1DB954] transition-all duration-300 shadow-lg hover:-translate-y-1">
                      <SpotifyIcon size={23} />
                    </a>
                  )}
                  {socialLinks.appleMusic && (
                    <a href={socialLinks.appleMusic} target="_blank" rel="noopener noreferrer" title="Apple Music" aria-label="Listen on Apple Music" className="w-14 h-14 rounded-full bg-card/50 backdrop-blur-xl border border-border/50 flex items-center justify-center text-foreground hover:bg-[#FA243C] hover:text-white hover:border-[#FA243C] transition-all duration-300 shadow-lg hover:-translate-y-1">
                      <AppleMusicIcon size={23} />
                    </a>
                  )}
                  {socialLinks.youtubeMusic && (
                    <a href={socialLinks.youtubeMusic} target="_blank" rel="noopener noreferrer" title="YouTube Music" aria-label="Listen on YouTube Music" className="w-14 h-14 rounded-full bg-card/50 backdrop-blur-xl border border-border/50 flex items-center justify-center text-foreground hover:bg-[#FF0000] hover:text-white hover:border-[#FF0000] transition-all duration-300 shadow-lg hover:-translate-y-1">
                      <YouTubeMusicIcon size={23} />
                    </a>
                  )}
                  {socialLinks.tidal && (
                    <a href={socialLinks.tidal} target="_blank" rel="noopener noreferrer" title="TIDAL" aria-label="Listen on TIDAL" className="w-14 h-14 rounded-full bg-card/50 backdrop-blur-xl border border-border/50 flex items-center justify-center text-foreground hover:bg-slate-950 hover:text-white hover:border-slate-950 transition-all duration-300 shadow-lg hover:-translate-y-1">
                      <TidalIcon size={24} />
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <CTABanner
        eyebrow="Collaborate"
        headline="Work With Our Artists"
        body="Interested in commissioning an artist or featuring them in your next project? Get in touch with us."
        primaryCta={{ label: 'Partner With Us', href: '/contact' }}
        theme="muted"
      />
    </main>
  );
}
