import type { MetadataRoute } from 'next';
import { SITE_NAME, SITE_SHORT_NAME } from '@/lib/seo';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE_NAME,
    short_name: SITE_SHORT_NAME,
    description:
      'A contemporary Toronto creative platform amplifying local artists through the Muse & Medium podcast, monthly showcases, and intimate creative experiences.',
    start_url: '/en',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#0cbcf5',
    icons: [
      {
        src: '/logo.png',
        sizes: '766x766',
        type: 'image/png',
      },
    ],
  };
}
