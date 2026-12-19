import type { MetadataRoute } from 'next';
import prisma from '@/lib/prisma';
import { DEFAULT_LOCALE, SITE_URL, SUPPORTED_LOCALES, localizedUrl } from '@/lib/seo';

// Revalidate sitemap hourly so newly published members/showcases appear automatically
export const revalidate = 3600;

interface StaticRouteConfig {
  path: string;
  changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'];
  priority: number;
}

const STATIC_ROUTES: StaticRouteConfig[] = [
  { path: '', changeFrequency: 'weekly', priority: 1.0 },
  { path: '/podcast', changeFrequency: 'weekly', priority: 0.9 },
  { path: '/showcase', changeFrequency: 'weekly', priority: 0.9 },
  { path: '/showcase/archive', changeFrequency: 'weekly', priority: 0.8 },
  { path: '/workshops', changeFrequency: 'weekly', priority: 0.9 },
  { path: '/members', changeFrequency: 'weekly', priority: 0.85 },
  { path: '/about', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/for-artists', changeFrequency: 'monthly', priority: 0.85 },
  { path: '/partnerships', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/contact', changeFrequency: 'monthly', priority: 0.7 },
];

function buildLocalizedEntries(
  path: string,
  lastModified: Date,
  changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'],
  priority: number
): MetadataRoute.Sitemap {
  const languages = {
    en: localizedUrl('en', path),
    fr: localizedUrl('fr', path),
    'x-default': localizedUrl(DEFAULT_LOCALE, path),
  };

  return SUPPORTED_LOCALES.map((locale) => ({
    url: localizedUrl(locale, path),
    lastModified,
    changeFrequency,
    priority,
    alternates: { languages },
  }));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const entries: MetadataRoute.Sitemap = [];

  for (const route of STATIC_ROUTES) {
    entries.push(...buildLocalizedEntries(route.path, now, route.changeFrequency, route.priority));
  }

  try {
    const [members, showcases, podcasts, events] = await Promise.all([
      prisma.member.findMany({
        where: { isPublished: true },
        select: { id: true, updatedAt: true },
        orderBy: { updatedAt: 'desc' },
      }),
      prisma.showcase.findMany({
        select: { id: true, updatedAt: true },
        orderBy: { updatedAt: 'desc' },
      }),
      prisma.podcast.findMany({
        select: { id: true, updatedAt: true },
        orderBy: { updatedAt: 'desc' },
      }),
      prisma.event.findMany({
        select: { id: true, updatedAt: true },
        orderBy: { updatedAt: 'desc' },
      }),
    ]);

    for (const member of members) {
      entries.push(
        ...buildLocalizedEntries(
          `/members/${member.id}`,
          member.updatedAt,
          'monthly',
          0.75
        )
      );
    }

    for (const showcase of showcases) {
      entries.push(
        ...buildLocalizedEntries(
          `/showcase/${showcase.id}`,
          showcase.updatedAt,
          'monthly',
          0.75
        )
      );
    }

    for (const podcast of podcasts) {
      entries.push(
        ...buildLocalizedEntries(
          `/podcast/${podcast.id}`,
          podcast.updatedAt,
          'monthly',
          0.75
        )
      );
    }

    for (const event of events) {
      entries.push(
        ...buildLocalizedEntries(
          `/workshops/${event.id}`,
          event.updatedAt,
          'weekly',
          0.75
        )
      );
    }
  } catch (error) {
    // Gracefully fall back to static routes if the database is unreachable during build
    console.error('Sitemap: failed to fetch dynamic records', error);
  }

  // Ensure root apex URL is represented with canonical host reference
  void SITE_URL;
  return entries;
}
