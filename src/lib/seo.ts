import type { Metadata } from 'next';

export const SITE_URL = 'https://tvas.ca';
export const SITE_NAME = 'The Village Art Studio';
export const SITE_SHORT_NAME = 'TVAS';
export const SITE_EMAIL = 'info@tvas.ca';
export const SITE_CITY = 'Toronto';
export const SITE_REGION = 'Ontario';
export const SITE_COUNTRY = 'CA';
export const DEFAULT_LOCALE = 'en';
export const SUPPORTED_LOCALES = ['en', 'fr'] as const;
export type SupportedLocale = (typeof SUPPORTED_LOCALES)[number];

export const SOCIAL_LINKS = [
  'https://www.facebook.com/profile.php?id=61554590920288',
  'https://www.instagram.com/tvas.ca/',
  'https://www.tiktok.com/@tvas.ca',
] as const;

export const DEFAULT_OG_IMAGE = '/opengraph-image';

/**
 * Normalize a relative or external asset path into an absolute URL.
 */
export function toAbsoluteUrl(pathOrUrl: string | null | undefined): string {
  if (!pathOrUrl) return `${SITE_URL}${DEFAULT_OG_IMAGE}`;
  if (pathOrUrl.startsWith('http://') || pathOrUrl.startsWith('https://')) {
    return pathOrUrl;
  }
  const normalized = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  return `${SITE_URL}${normalized}`;
}

/**
 * Build a localized canonical URL for a given route path (e.g. '', '/about', '/members/abc').
 */
export function localizedUrl(locale: string, path: string = ''): string {
  const cleanPath = path === '/' ? '' : path.startsWith('/') ? path : path ? `/${path}` : '';
  return `${SITE_URL}/${locale}${cleanPath}`;
}

/**
 * Collapse whitespace and trim text to a clean meta description length.
 */
export function truncateDescription(text: string | null | undefined, maxLength = 158): string {
  if (!text) return '';
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLength) return clean;
  const sliced = clean.slice(0, maxLength - 1);
  const lastSpace = sliced.lastIndexOf(' ');
  return `${(lastSpace > 80 ? sliced.slice(0, lastSpace) : sliced).trimEnd()}…`;
}

interface BuildPageMetadataOptions {
  locale: string;
  /** Route path without locale prefix, e.g. '' for home, '/about', '/members/123'. */
  path: string;
  title: string;
  description: string;
  image?: string | null;
  imageAlt?: string;
  type?: 'website' | 'article' | 'profile';
  robots?: Metadata['robots'];
  keywords?: string[];
}

/**
 * Build complete SEO, OpenGraph, Twitter, canonical, and hreflang metadata for a localized page.
 */
export function buildPageMetadata({
  locale,
  path,
  title,
  description,
  image,
  imageAlt,
  type = 'website',
  robots,
  keywords,
}: BuildPageMetadataOptions): Metadata {
  const safeLocale = locale === 'fr' ? 'fr' : 'en';
  const canonical = localizedUrl(safeLocale, path);
  const ogImageUrl = toAbsoluteUrl(image || DEFAULT_OG_IMAGE);
  const ogLocale = safeLocale === 'fr' ? 'fr_CA' : 'en_CA';
  const alternateOgLocale = safeLocale === 'fr' ? 'en_CA' : 'fr_CA';
  const cleanDescription = truncateDescription(description, 160);

  return {
    title,
    description: cleanDescription,
    ...(keywords?.length ? { keywords } : {}),
    alternates: {
      canonical,
      languages: {
        en: localizedUrl('en', path),
        fr: localizedUrl('fr', path),
        'x-default': localizedUrl(DEFAULT_LOCALE, path),
      },
    },
    openGraph: {
      type,
      siteName: SITE_NAME,
      title,
      description: cleanDescription,
      url: canonical,
      locale: ogLocale,
      alternateLocale: [alternateOgLocale],
      images: [
        {
          url: ogImageUrl,
          alt: imageAlt || title,
          ...(image ? {} : { width: 1200, height: 630 }),
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description: cleanDescription,
      images: [ogImageUrl],
    },
    ...(robots ? { robots } : {}),
  };
}

export function buildOrganizationJsonLd(locale: string) {
  const isFr = locale === 'fr';
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${SITE_URL}/#organization`,
    name: SITE_NAME,
    alternateName: SITE_SHORT_NAME,
    url: SITE_URL,
    logo: {
      '@type': 'ImageObject',
      url: `${SITE_URL}/logo.png`,
      width: 766,
      height: 766,
    },
    image: `${SITE_URL}${DEFAULT_OG_IMAGE}`,
    description: isFr
      ? 'The Village Art Studio est une plateforme créative contemporaine à Toronto qui amplifie les artistes locaux grâce au balado Muse & Medium, aux vitrines mensuelles et aux expériences créatives intimes.'
      : 'The Village Art Studio is a contemporary creative platform in Toronto that amplifies local artists through the Muse & Medium podcast, monthly showcases, and intimate creative experiences.',
    email: SITE_EMAIL,
    foundingLocation: {
      '@type': 'Place',
      name: `${SITE_CITY}, ${SITE_REGION}, Canada`,
      address: {
        '@type': 'PostalAddress',
        addressLocality: SITE_CITY,
        addressRegion: SITE_REGION,
        addressCountry: SITE_COUNTRY,
      },
    },
    areaServed: {
      '@type': 'City',
      name: SITE_CITY,
    },
    founder: {
      '@type': 'Person',
      name: 'Jacky Ho',
      jobTitle: 'Founder',
    },
    contactPoint: [
      {
        '@type': 'ContactPoint',
        contactType: 'general inquiries',
        email: SITE_EMAIL,
        availableLanguage: ['English', 'French'],
      },
    ],
    sameAs: [...SOCIAL_LINKS],
  };
}

export function buildWebSiteJsonLd(locale: string) {
  const isFr = locale === 'fr';
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    url: SITE_URL,
    name: SITE_NAME,
    alternateName: SITE_SHORT_NAME,
    inLanguage: ['en-CA', 'fr-CA'],
    description: isFr
      ? 'Plateforme créative de Toronto amplifiant les artistes locaux.'
      : 'Toronto creative platform amplifying local artists through podcast conversations, monthly showcases, and intimate experiences.',
    publisher: {
      '@id': `${SITE_URL}/#organization`,
    },
  };
}

export interface BreadcrumbItem {
  name: string;
  url: string;
}

export function buildBreadcrumbJsonLd(items: BreadcrumbItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export interface PodcastEpisodeInput {
  id: string;
  title: string;
  description: string;
  artist: string;
  youtubeId: string;
  imageUrl?: string | null;
  listenUrl?: string | null;
  createdAt: Date;
}

export function buildPodcastSeriesJsonLd(locale: string, episodes: PodcastEpisodeInput[]) {
  const isFr = locale === 'fr';
  const pageUrl = localizedUrl(locale, '/podcast');
  return {
    '@context': 'https://schema.org',
    '@type': 'PodcastSeries',
    '@id': `${SITE_URL}/#podcast`,
    name: 'Muse & Medium',
    url: pageUrl,
    inLanguage: isFr ? 'fr-CA' : 'en-CA',
    description: isFr
      ? "Muse & Medium est le balado de The Village Art Studio mettant en vedette des conversations approfondies avec des artistes locaux de Toronto."
      : "Muse & Medium is The Village Art Studio's podcast featuring long-form conversations with local Toronto artists about their creative process, lives, and art.",
    image: `${SITE_URL}/podcast-cover.png`,
    author: {
      '@id': `${SITE_URL}/#organization`,
    },
    publisher: {
      '@id': `${SITE_URL}/#organization`,
    },
    episode: episodes.slice(0, 20).map((ep) => ({
      '@type': 'PodcastEpisode',
      name: ep.title,
      description: truncateDescription(ep.description, 300),
      url: ep.listenUrl || `https://www.youtube.com/watch?v=${ep.youtubeId}`,
      datePublished: ep.createdAt.toISOString(),
      image: toAbsoluteUrl(ep.imageUrl || '/podcast-cover.png'),
      associatedMedia: {
        '@type': 'VideoObject',
        name: ep.title,
        description: truncateDescription(ep.description, 300),
        thumbnailUrl: `https://img.youtube.com/vi/${ep.youtubeId}/maxresdefault.jpg`,
        uploadDate: ep.createdAt.toISOString(),
        embedUrl: `https://www.youtube.com/embed/${ep.youtubeId}`,
        contentUrl: `https://www.youtube.com/watch?v=${ep.youtubeId}`,
      },
      partOfSeries: {
        '@id': `${SITE_URL}/#podcast`,
      },
      ...(ep.artist
        ? {
            contributor: {
              '@type': 'Person',
              name: ep.artist,
            },
          }
        : {}),
    })),
  };
}

export interface EventInput {
  id: string;
  title: string;
  description: string;
  location: string;
  eventDate?: string | null;
  imageUrl?: string | null;
  link?: string | null;
  createdAt: Date;
}

export function buildEventsJsonLd(locale: string, events: EventInput[]) {
  const pageUrl = localizedUrl(locale, '/workshops');
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: locale === 'fr' ? 'Expériences & Ateliers — The Village Art Studio' : 'Experiences & Workshops — The Village Art Studio',
    url: pageUrl,
    itemListElement: events.slice(0, 20).map((event, index) => {
      const startDate = event.eventDate && /^\d{4}-\d{2}-\d{2}/.test(event.eventDate)
        ? event.eventDate
        : event.createdAt.toISOString().slice(0, 10);

      return {
        '@type': 'ListItem',
        position: index + 1,
        item: {
          '@type': 'Event',
          name: event.title,
          description: truncateDescription(event.description, 300),
          startDate,
          eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
          eventStatus: 'https://schema.org/EventScheduled',
          image: [toAbsoluteUrl(event.imageUrl || '/la_gloria_interior.jpeg')],
          url: event.link || pageUrl,
          location: {
            '@type': 'Place',
            name: event.location || 'La Gloria Mexican Coffee, Toronto',
            address: {
              '@type': 'PostalAddress',
              addressLocality: SITE_CITY,
              addressRegion: SITE_REGION,
              addressCountry: SITE_COUNTRY,
            },
          },
          organizer: {
            '@id': `${SITE_URL}/#organization`,
          },
        },
      };
    }),
  };
}

export interface MemberSocialLinks {
  website?: string;
  facebook?: string;
  instagram?: string;
  twitter?: string;
  tiktok?: string;
  spotify?: string;
  appleMusic?: string;
  youtubeMusic?: string;
  tidal?: string;
}

function normalizeHandleUrl(value: string | undefined, base: string): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) return trimmed;
  return `${base}${trimmed.replace(/^@/, '')}`;
}

export function extractMemberSameAs(socialLinks: MemberSocialLinks): string[] {
  const candidates = [
    socialLinks.website && socialLinks.website.trim().startsWith('http')
      ? socialLinks.website.trim()
      : socialLinks.website?.trim()
        ? `https://${socialLinks.website.trim()}`
        : null,
    normalizeHandleUrl(socialLinks.facebook, 'https://www.facebook.com/'),
    normalizeHandleUrl(socialLinks.instagram, 'https://www.instagram.com/'),
    normalizeHandleUrl(socialLinks.twitter, 'https://x.com/'),
    normalizeHandleUrl(socialLinks.tiktok, 'https://www.tiktok.com/@'),
    socialLinks.spotify?.trim() || null,
    socialLinks.appleMusic?.trim() || null,
    socialLinks.youtubeMusic?.trim() || null,
    socialLinks.tidal?.trim() || null,
  ];
  return candidates.filter((u): u is string => Boolean(u));
}

export interface MemberJsonLdInput {
  id: string;
  name: string;
  roleLabel: string;
  statement: string;
  imageUrl?: string | null;
  socialLinks: MemberSocialLinks;
}

export function buildMemberJsonLd(locale: string, member: MemberJsonLdInput) {
  const url = localizedUrl(locale, `/members/${member.id}`);
  const sameAs = extractMemberSameAs(member.socialLinks);

  return {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    url,
    mainEntity: {
      '@type': 'Person',
      name: member.name,
      jobTitle: member.roleLabel,
      description: truncateDescription(member.statement, 300),
      url,
      image: toAbsoluteUrl(member.imageUrl || '/artist-placeholder.png'),
      memberOf: {
        '@id': `${SITE_URL}/#organization`,
      },
      ...(sameAs.length ? { sameAs } : {}),
    },
  };
}

export interface ShowcaseJsonLdInput {
  id: string;
  title: string;
  artistName: string;
  medium: string;
  series: string;
  statement: string;
  monthYear: string;
  imageUrl?: string | null;
  createdAt: Date;
}

export function buildShowcaseJsonLd(locale: string, showcase: ShowcaseJsonLdInput) {
  const url = localizedUrl(locale, `/showcase/${showcase.id}`);
  return {
    '@context': 'https://schema.org',
    '@type': 'ExhibitionEvent',
    name: `${showcase.artistName} — ${showcase.title}`,
    description: truncateDescription(showcase.statement, 300),
    url,
    startDate: showcase.createdAt.toISOString().slice(0, 10),
    image: [toAbsoluteUrl(showcase.imageUrl || '/showcase-thumb.png')],
    artMedium: showcase.medium,
    eventAttendanceMode: 'https://schema.org/MixedEventAttendanceMode',
    location: {
      '@type': 'Place',
      name: SITE_NAME,
      address: {
        '@type': 'PostalAddress',
        addressLocality: SITE_CITY,
        addressRegion: SITE_REGION,
        addressCountry: SITE_COUNTRY,
      },
    },
    organizer: {
      '@id': `${SITE_URL}/#organization`,
    },
    performer: {
      '@type': 'Person',
      name: showcase.artistName,
    },
    about: {
      '@type': 'CreativeWorkSeries',
      name: showcase.series || showcase.title,
    },
  };
}

export interface FaqItemInput {
  question: string;
  answer: string;
}

export function buildFaqJsonLd(items: FaqItemInput[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };
}

export function buildPodcastEpisodeJsonLd(locale: string, episode: PodcastEpisodeInput) {
  const isFr = locale === 'fr';
  const pageUrl = localizedUrl(locale, `/podcast/${episode.id}`);
  return {
    '@context': 'https://schema.org',
    '@type': 'PodcastEpisode',
    name: episode.title,
    description: truncateDescription(episode.description, 300),
    url: pageUrl,
    inLanguage: isFr ? 'fr-CA' : 'en-CA',
    datePublished: episode.createdAt.toISOString(),
    image: toAbsoluteUrl(episode.imageUrl || '/podcast-cover.png'),
    partOfSeries: {
      '@type': 'PodcastSeries',
      '@id': `${SITE_URL}/#podcast`,
      name: 'Muse & Medium',
      url: localizedUrl(locale, '/podcast'),
    },
    associatedMedia: {
      '@type': 'VideoObject',
      name: episode.title,
      description: truncateDescription(episode.description, 300),
      thumbnailUrl: `https://img.youtube.com/vi/${episode.youtubeId}/maxresdefault.jpg`,
      uploadDate: episode.createdAt.toISOString(),
      embedUrl: `https://www.youtube.com/embed/${episode.youtubeId}`,
      contentUrl: episode.listenUrl || `https://www.youtube.com/watch?v=${episode.youtubeId}`,
    },
    ...(episode.artist
      ? {
          contributor: {
            '@type': 'Person',
            name: episode.artist,
          },
        }
      : {}),
  };
}

export function buildSingleEventJsonLd(locale: string, event: EventInput) {
  const pageUrl = localizedUrl(locale, `/workshops/${event.id}`);
  const startDate =
    event.eventDate && /^\d{4}-\d{2}-\d{2}/.test(event.eventDate)
      ? event.eventDate
      : event.createdAt.toISOString().slice(0, 10);

  return {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: event.title,
    description: truncateDescription(event.description, 300),
    startDate,
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    eventStatus: 'https://schema.org/EventScheduled',
    image: [toAbsoluteUrl(event.imageUrl || '/la_gloria_interior.jpeg')],
    url: pageUrl,
    ...(event.link ? { offers: { '@type': 'Offer', url: event.link, availability: 'https://schema.org/InStock' } } : {}),
    location: {
      '@type': 'Place',
      name: event.location || 'La Gloria Mexican Coffee, Toronto',
      address: {
        '@type': 'PostalAddress',
        addressLocality: SITE_CITY,
        addressRegion: SITE_REGION,
        addressCountry: SITE_COUNTRY,
      },
    },
    organizer: {
      '@id': `${SITE_URL}/#organization`,
    },
  };
}
