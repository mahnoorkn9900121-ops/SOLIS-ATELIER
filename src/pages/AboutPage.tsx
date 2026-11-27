import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext.tsx';
import { SplitTextReveal } from '../components/animations/SplitTextReveal.tsx';
import { SafeImage } from '../components/ui/SafeImage.tsx';
import { PageMeta } from '../components/ui/PageMeta.tsx';

export const AboutPage: React.FC = () => {
  const { siteContent, homepage, settings } = useStore();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16">
      <PageMeta
        title={`About Us — ${settings.storeName}`}
        description={siteContent.aboutHeading}
      />

      <div className="max-w-3xl mb-12">
        <p className="text-xs text-[#6B6A66] dark:text-neutral-400 mb-3">Home / About Us</p>
        <SplitTextReveal as="h1" immediate className="font-display text-4xl sm:text-5xl font-semibold leading-tight">
          {siteContent.aboutHeading}
        </SplitTextReveal>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        <div className="lg:col-span-7 rounded-2xl overflow-hidden border border-black/10 dark:border-white/10 aspect-[16/10] bg-[#ECEAE4] dark:bg-neutral-900">
          <SafeImage
            src={homepage.heroImage}
            alt={settings.storeName}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="lg:col-span-5 space-y-6">
          {siteContent.aboutParagraphs.map((para, index) => (
            <p
              key={index}
              className="text-base leading-relaxed text-[#3F3E3B] dark:text-neutral-300"
            >
              {para}
            </p>
          ))}

          <blockquote className="pt-6 border-t border-black/10 dark:border-white/10 font-display text-2xl italic text-[#141413] dark:text-[#F8F7F4]">
            “{siteContent.craftsmanshipQuote}”
          </blockquote>

          <div className="pt-4">
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#141413] dark:bg-[#F8F7F4] text-[#F8F7F4] dark:text-[#141413] text-sm font-medium hover:bg-[#9A6B38] transition-colors"
            >
              Explore the Collection
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
