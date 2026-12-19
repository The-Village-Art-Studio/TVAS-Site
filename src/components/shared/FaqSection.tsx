import JsonLd from '@/components/shared/JsonLd';
import { ChevronDown, HelpCircle } from 'lucide-react';
import { buildFaqJsonLd } from '@/lib/seo';

export interface FaqItem {
  question: string;
  answer: string;
}

interface FaqSectionProps {
  eyebrow: string;
  headline: string;
  items: FaqItem[];
  className?: string;
}

/**
 * Accessible FAQ section using native <details>/<summary> so full Q&A text is
 * always present in server-rendered HTML, paired with FAQPage JSON-LD schema.
 */
export default function FaqSection({
  eyebrow,
  headline,
  items,
  className = '',
}: FaqSectionProps) {
  if (!items.length) return null;

  return (
    <section className={`py-20 lg:py-28 relative overflow-hidden ${className}`}>
      <JsonLd data={buildFaqJsonLd(items)} />
      <div className="container mx-auto px-6 max-w-4xl relative z-10">
        <div className="text-center mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-[10px] font-bold uppercase tracking-widest mb-6">
            <HelpCircle size={12} />
            {eyebrow}
          </div>
          <h2 className="text-3xl lg:text-5xl font-extrabold tracking-tight leading-tight">
            {headline}
          </h2>
        </div>

        <div className="space-y-4">
          {items.map((item, index) => (
            <details
              key={index}
              className="group rounded-3xl bg-card/60 backdrop-blur-xl border border-border/60 shadow-sm hover:border-primary/30 transition-colors overflow-hidden"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 px-7 py-6 text-left font-bold text-lg text-foreground marker:content-none [&::-webkit-details-marker]:hidden">
                <span>{item.question}</span>
                <ChevronDown
                  size={20}
                  className="shrink-0 text-primary transition-transform duration-300 group-open:rotate-180"
                />
              </summary>
              <div className="px-7 pb-6 pt-0 text-muted-foreground leading-relaxed text-base">
                {item.answer}
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
