import React from 'react';
import { Calendar, Clock, Users, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/routing';

interface WorkshopCardProps {
  title: string;
  artist: string;
  date: string;
  duration: string;
  capacity: string;
  description: string;
  cta: string;
  imageUrl?: string;
  detailsHref?: string;
  externalHref?: string;
}

export default function WorkshopCard({ 
  title, 
  artist, 
  date, 
  duration, 
  capacity, 
  description, 
  cta,
  imageUrl,
  detailsHref,
  externalHref
}: WorkshopCardProps) {
  return (
    <div className="group relative flex flex-col rounded-[2.5rem] bg-card/50 backdrop-blur-xl border border-border/50 shadow-xl hover:shadow-2xl hover:-translate-y-2 transition-all duration-500 overflow-hidden">
      {/* Image Section */}
      <div className="relative aspect-square overflow-hidden bg-muted">
        {imageUrl ? (
          <img 
            src={imageUrl} 
            alt={title} 
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-primary/5">
            <Calendar size={48} className="text-primary/20" />
          </div>
        )}
        <div className="absolute top-6 left-6 flex flex-wrap gap-2 z-20">
          <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-white/90 backdrop-blur-md text-primary text-[10px] font-black uppercase tracking-widest shadow-lg">
            <Calendar size={12} />
            {date}
          </div>
        </div>
      </div>

      <div className="p-8 lg:p-10 relative z-10 flex flex-col h-full">
        {/* Decorative accent */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl -mr-16 -mt-16 group-hover:bg-primary/20 transition-colors duration-500" />
        
        <div className="flex flex-wrap gap-4 mb-6">
          <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-muted text-muted-foreground text-[10px] font-bold uppercase tracking-widest">
            <Clock size={12} />
            {duration}
          </div>
          <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-muted text-muted-foreground text-[10px] font-bold uppercase tracking-widest">
            <Users size={12} />
            {capacity}
          </div>
        </div>

        <h3 className="text-2xl font-bold text-foreground mb-2 group-hover:text-primary transition-colors leading-tight">
          {detailsHref ? (
            <Link href={detailsHref} className="hover:underline underline-offset-4">
              {title}
            </Link>
          ) : (
            title
          )}
        </h3>
        <p className="text-primary font-bold text-xs uppercase tracking-widest mb-6">
          {artist}
        </p>
        
        <p className="text-muted-foreground leading-relaxed mb-10 line-clamp-4 flex-grow whitespace-pre-line">
          {description}
        </p>

        <div className="flex flex-wrap items-center gap-4">
          <Button asChild variant="outline" className="self-start rounded-full px-8 border-primary text-primary hover:bg-primary hover:text-white transition-all duration-300 shadow-lg group/btn">
            {detailsHref ? (
              <Link href={detailsHref}>
                {cta}
                <ArrowRight className="ml-2 h-4 w-4 group-hover/btn:translate-x-1 transition-transform" />
              </Link>
            ) : externalHref ? (
              <a href={externalHref} target="_blank" rel="noopener noreferrer">
                {cta}
                <ArrowRight className="ml-2 h-4 w-4 group-hover/btn:translate-x-1 transition-transform" />
              </a>
            ) : (
              <Link href="/workshops">
                {cta}
                <ArrowRight className="ml-2 h-4 w-4 group-hover/btn:translate-x-1 transition-transform" />
              </Link>
            )}
          </Button>
          {detailsHref && externalHref && (
            <a
              href={externalHref}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-bold uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors"
            >
              RSVP ↗
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
