import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, Sparkles, Truck } from 'lucide-react';
import { useStore } from '../context/StoreContext.tsx';
import { SplitTextReveal } from '../components/animations/SplitTextReveal.tsx';
import { HeroShowcase } from '../components/hero/HeroShowcase.tsx';
import { FeaturedFlipSlider } from '../components/gallery/FeaturedFlipSlider.tsx';
import { Archive3DCarousel } from '../components/gallery/Archive3DCarousel.tsx';
import { FlipModalGallery } from '../components/gallery/FlipModalGallery.tsx';
import { FlipProductCarousel } from '../components/gallery/FlipProductCarousel.tsx';
import { SafeImage } from '../components/ui/SafeImage.tsx';
import { PageMeta } from '../components/ui/PageMeta.tsx';
import { formatPrice } from '../lib/utils/format.ts';

export const HomePage: React.FC = () => {
  const { homepage, products, categories, settings, siteContent } = useStore();

  const orgSchema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: settings.storeName,
    description: siteContent.footerSummary,
    email: settings.contactEmail,
    url: typeof window !== 'undefined' ? window.location.origin : '',
  };

  return (
    <div>
      <PageMeta
        title={`${settings.storeName} — ${siteContent.tagline}`}
        description={homepage.heroDescription}
        structuredData={orgSchema}
      />

      {/* Section 1: Interactive Dark Studio Hero Showcase */}
      <HeroShowcase products={products} />

      {/* Section 2: Featured Collections & Flip Collection Showcase */}
      <section className="border-t border-black/10 dark:border-white/10 py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 lg:mb-12">
            <div className="max-w-xl">
              <p className="text-[11px] uppercase tracking-[0.18em] text-[#6B6A66] dark:text-neutral-400 mb-2">
                Departments
              </p>
              <SplitTextReveal
                as="h2"
                className="font-display text-3xl sm:text-4xl font-semibold text-[#141413] dark:text-[#F8F7F4]"
              >
                Featured Collections
              </SplitTextReveal>
            </div>
            <Link
              to="/categories"
              className="inline-flex items-center gap-1.5 text-sm font-medium underline underline-offset-4 hover:text-[#9A6B38] transition-colors whitespace-nowrap shrink-0"
            >
              All Collections
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-7">
            {categories.slice(0, 4).map((cat, idx) => {
              const count = products.filter((p) => p.categoryId === cat.id).length;
              return (
                <Link
                  key={cat.id}
                  to={`/shop?category=${encodeURIComponent(cat.slug)}`}
                  className="group flex flex-col rounded-2xl overflow-hidden border border-black/10 dark:border-white/10 bg-white dark:bg-neutral-900 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:shadow-[0_18px_40px_-18px_rgba(20,20,19,0.22)] hover:border-black/20 dark:hover:border-white/20"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-[#ECEAE4] dark:bg-neutral-800">
                    <SafeImage
                      src={cat.image}
                      alt={cat.name}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    />
                  </div>
                  <div className="p-5 sm:p-6 flex flex-col flex-1 justify-between gap-3">
                    <div>
                      <div className="flex items-center justify-between gap-2 text-[11px] font-mono-tabular uppercase tracking-[0.14em] text-[#6B6A66] dark:text-neutral-400 mb-1.5">
                        <span>
                          {String(count).padStart(2, '0')} {count === 1 ? 'Piece' : 'Pieces'}
                        </span>
                        <span>{String(idx + 1).padStart(2, '0')}</span>
                      </div>
                      <h3 className="font-display text-xl font-semibold text-[#141413] dark:text-[#F8F7F4] group-hover:text-[#9A6B38] transition-colors">
                        {cat.name}
                      </h3>
                      <p className="mt-1.5 text-xs text-[#6B6A66] dark:text-neutral-400 line-clamp-2 leading-relaxed">
                        {cat.description}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#141413] dark:text-[#F8F7F4] group-hover:text-[#9A6B38] pt-2.5 border-t border-black/5 dark:border-white/5 transition-colors">
                      Browse Collection
                      <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>

          {/* Interactive GSAP Flip Carousel Showcase */}
          {products.length > 0 && (
            <div className="mt-16 pt-14 border-t border-black/10 dark:border-white/10">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.18em] text-[#6B6A66] dark:text-neutral-400 mb-2">
                    Curated Highlights
                  </p>
                  <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#141413] dark:text-[#F8F7F4]">
                    Flip Collection Showcase
                  </h2>
                </div>
                <Link
                  to="/shop"
                  className="inline-flex items-center gap-1.5 text-sm font-medium underline underline-offset-4 hover:text-[#9A6B38] transition-colors whitespace-nowrap shrink-0"
                >
                  Shop Full Catalog
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
              <FlipProductCarousel products={products} />
            </div>
          )}
        </div>
      </section>

      {/* Section 4: Featured Signatures — Interactive GSAP Flip Showcase */}
      {homepage.showFeaturedSlider && (
        <section className="border-t border-black/10 dark:border-white/10 py-16 lg:py-24 bg-[#ECEAE4]/40 dark:bg-neutral-900/35">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-10 lg:mb-14">
              <p className="text-[11px] uppercase tracking-[0.18em] text-[#6B6A66] dark:text-neutral-400 mb-2">
                Interactive Edition
              </p>
              <SplitTextReveal
                as="h2"
                className="font-display text-3xl sm:text-4xl font-semibold text-[#141413] dark:text-[#F8F7F4] mb-3"
              >
                {homepage.featuredSectionTitle}
              </SplitTextReveal>
              <p className="text-sm sm:text-base text-[#6B6A66] dark:text-neutral-400">
                {homepage.featuredSectionSubtitle}
              </p>
            </div>
            <FeaturedFlipSlider products={products} />
          </div>
        </section>
      )}

      {/* Section 5: Continuous Archive — Dark 3D Perspective Product Carousel */}
      {homepage.showLoopGallery && (
        <section className="border-t border-black/10 dark:border-white/10 py-14 sm:py-16 lg:py-20 bg-[#0B0B0A] text-[#F8F7F4] overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6 sm:mb-8">
              <div className="max-w-xl">
                <p className="text-[11px] uppercase tracking-[0.2em] text-[#C69760] mb-2.5">
                  The Complete Line
                </p>
                <SplitTextReveal
                  as="h2"
                  className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold tracking-[0.04em] uppercase text-[#F8F7F4] mb-2"
                >
                  CONTINUOUS ARCHIVE
                </SplitTextReveal>
                <p className="text-sm sm:text-base text-neutral-400">
                  Explore the complete collection of SOLIS ATELIER objects.
                </p>
              </div>
              <Link
                to="/shop"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#F8F7F4]/90 underline underline-offset-4 hover:text-[#C69760] transition-colors whitespace-nowrap shrink-0"
              >
                View Full Catalog
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <Archive3DCarousel products={products} />
          </div>
        </section>
      )}

      {/* Section 6: Visual Lookbook + Promotional Pillars + Brand Introduction */}
      {(homepage.showFlipGallery || homepage.showStorySection) && (
        <section className="border-t border-black/10 dark:border-white/10 py-16 lg:py-24 bg-[#ECEAE4]/30 dark:bg-neutral-900/25">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20">
            {homepage.showFlipGallery && (
              <div>
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
                  <div className="max-w-2xl">
                    <p className="text-[11px] uppercase tracking-[0.18em] text-[#6B6A66] dark:text-neutral-400 mb-2">
                      Quick Inspection
                    </p>
                    <SplitTextReveal
                      as="h2"
                      className="font-display text-3xl sm:text-4xl font-semibold text-[#141413] dark:text-[#F8F7F4] mb-2"
                    >
                      {homepage.flipGalleryTitle}
                    </SplitTextReveal>
                    <p className="text-sm text-[#6B6A66] dark:text-neutral-400">
                      {homepage.flipGallerySubtitle}
                    </p>
                  </div>
                  <Link
                    to="/shop"
                    className="inline-flex items-center gap-1.5 text-sm font-medium underline underline-offset-4 hover:text-[#9A6B38] transition-colors whitespace-nowrap shrink-0"
                  >
                    Browse All
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
                <FlipModalGallery products={products} />
              </div>
            )}

            {/* Promotional & Client Assurance Strip */}
            <div className="pt-14 border-t border-black/10 dark:border-white/10 grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
              <div className="p-6 sm:p-7 rounded-2xl border border-black/10 dark:border-white/10 bg-[#F8F7F4] dark:bg-neutral-900/70 hover:border-[#9A6B38]/40 transition-colors space-y-3">
                <div className="flex items-center justify-between">
                  <Truck className="w-5 h-5 text-[#9A6B38]" strokeWidth={1.65} />
                  <span className="text-[11px] font-mono-tabular text-[#6B6A66] dark:text-neutral-500">
                    01
                  </span>
                </div>
                <h3 className="font-display text-xl font-semibold text-[#141413] dark:text-[#F8F7F4]">
                  Complimentary Express Courier
                </h3>
                <p className="text-sm text-[#4A4945] dark:text-neutral-400 leading-relaxed">
                  Tracked nationwide delivery on orders over{' '}
                  <span className="font-mono-tabular font-medium text-[#141413] dark:text-[#F8F7F4]">
                    {formatPrice(settings.freeShippingThreshold, settings.currencySymbol)}
                  </span>
                  , dispatched same day before 4:00 PM.
                </p>
              </div>

              <div className="p-6 sm:p-7 rounded-2xl border border-black/10 dark:border-white/10 bg-[#F8F7F4] dark:bg-neutral-900/70 hover:border-[#9A6B38]/40 transition-colors space-y-3">
                <div className="flex items-center justify-between">
                  <ShieldCheck className="w-5 h-5 text-[#9A6B38]" strokeWidth={1.65} />
                  <span className="text-[11px] font-mono-tabular text-[#6B6A66] dark:text-neutral-500">
                    02
                  </span>
                </div>
                <h3 className="font-display text-xl font-semibold text-[#141413] dark:text-[#F8F7F4]">
                  14-Day Presentation Guarantee
                </h3>
                <p className="text-sm text-[#4A4945] dark:text-neutral-400 leading-relaxed">
                  {settings.returnPolicy}
                </p>
              </div>

              <div className="p-6 sm:p-7 rounded-2xl border border-black/10 dark:border-white/10 bg-[#F8F7F4] dark:bg-neutral-900/70 hover:border-[#9A6B38]/40 transition-colors space-y-3">
                <div className="flex items-center justify-between">
                  <Sparkles className="w-5 h-5 text-[#9A6B38]" strokeWidth={1.65} />
                  <span className="text-[11px] font-mono-tabular text-[#6B6A66] dark:text-neutral-500">
                    03
                  </span>
                </div>
                <h3 className="font-display text-xl font-semibold text-[#141413] dark:text-[#F8F7F4]">
                  Small-Batch Craftsmanship
                </h3>
                <p className="text-sm text-[#4A4945] dark:text-neutral-400 leading-relaxed">
                  Every fragrance and hardware release is inspected, serial-numbered, and packed in
                  linen-wrapped presentation boxes.
                </p>
              </div>
            </div>

            {/* Brand Introduction */}
            {homepage.showStorySection && (
              <div className="pt-14 border-t border-black/10 dark:border-white/10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
                <div className="lg:col-span-5 space-y-3">
                  <p className="text-[11px] uppercase tracking-[0.18em] text-[#6B6A66] dark:text-neutral-400">
                    Our Studio
                  </p>
                  <SplitTextReveal
                    as="h2"
                    mode="lines"
                    className="font-display text-3xl sm:text-4xl font-semibold text-[#141413] dark:text-[#F8F7F4]"
                  >
                    {homepage.storyHeading}
                  </SplitTextReveal>
                </div>
                <div className="lg:col-span-7 space-y-6">
                  <p className="text-base leading-relaxed text-[#3F3E3B] dark:text-neutral-300 max-w-2xl">
                    {homepage.storyBody}
                  </p>
                  <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                    <div className="flex flex-wrap gap-4 text-xs text-[#6B6A66] dark:text-neutral-400">
                      <span>Small-Batch Formulation</span>
                      <span aria-hidden="true">·</span>
                      <span>Tracked Express Dispatch</span>
                      <span aria-hidden="true">·</span>
                      <span>Direct WhatsApp Concierge</span>
                    </div>
                    <Link
                      to="/about"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-black/15 dark:border-white/15 text-xs font-semibold uppercase tracking-[0.12em] text-[#141413] dark:text-[#F8F7F4] hover:border-[#141413] dark:hover:border-white hover:bg-black/[0.03] dark:hover:bg-white/[0.05] transition-colors whitespace-nowrap shrink-0"
                    >
                      About SOLIS ATELIER
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
};
