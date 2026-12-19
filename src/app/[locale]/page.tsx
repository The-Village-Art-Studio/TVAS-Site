import Hero from '@/components/Hero';
import Pillars from '@/components/Pillars';
import FeaturedThisMonth from '@/components/FeaturedThisMonth';
import AboutSection from '@/components/AboutSection';
import ForArtistsSection from '@/components/ForArtistsSection';
import PartnershipSection from '@/components/PartnershipSection';
import DoubleCTA from '@/components/DoubleCTA';
import FaqSection, { type FaqItem } from '@/components/shared/FaqSection';
import {getTranslations} from 'next-intl/server';
import {buildPageMetadata} from '@/lib/seo';

export async function generateMetadata({params}: {params: Promise<{locale: string}>}) {
  const {locale} = await params;
  const t = await getTranslations({locale, namespace: 'Meta'});
  return buildPageMetadata({
    locale,
    path: '',
    title: t('title'),
    description: t('description'),
    keywords: [
      'The Village Art Studio',
      'TVAS',
      'Toronto local artists',
      'Muse & Medium podcast',
      'Toronto art showcase',
      'Toronto art workshops',
      'La Gloria Mexican Coffee',
    ],
  });
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const faqT = await getTranslations({ locale, namespace: 'FAQ.home' });
  const faqItems = faqT.raw('items') as FaqItem[];
  return (
    <main>
      {/* 1. Hero — The Statement */}
      <Hero />

      {/* 2. Pillars — What We Do */}
      <Pillars />

      {/* 3. Featured This Month — The Living Room */}
      <FeaturedThisMonth locale={locale} />

      {/* 4. About — The Legend */}
      <AboutSection />

      {/* 5. For Artists — The Invitation */}
      <ForArtistsSection />

      {/* 6. Partnerships — The Bridge */}
      <PartnershipSection />

      {/* 7. FAQ — Answer Engine Optimization */}
      <FaqSection
        eyebrow={faqT('eyebrow')}
        headline={faqT('headline')}
        items={faqItems}
      />

      {/* 8. Final CTA — Choose Your Path */}
      <DoubleCTA />
    </main>
  );
}
