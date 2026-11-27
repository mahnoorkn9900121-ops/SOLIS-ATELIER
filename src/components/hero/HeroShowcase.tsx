import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ChevronDown, ChevronUp, ShoppingBag } from 'lucide-react';
import type { Product } from '../../types/store.ts';
import { useStore } from '../../context/StoreContext.tsx';
import { formatPrice, getDiscountPercentage, getEffectivePrice } from '../../lib/utils/format.ts';
import { SafeImage } from '../ui/SafeImage.tsx';

interface HeroShowcaseProps {
  products: Product[];
}

interface HeroSlideMeta {
  productId: string;
  scriptEyebrow: string;
  headline: string;
  subline: string;
  statNumber: string;
  statTop: string;
  statBottom: string;
}

const HERO_SLIDE_CONFIG: HeroSlideMeta[] = [
  {
    productId: 'prod-monolith-headphones',
    scriptEyebrow: 'Best quality',
    headline: 'MONOLITH',
    subline: 'FOR YOUR DAILY SOUND',
    statNumber: '2',
    statTop: 'Best sound fidelity',
    statBottom: 'YEARS WARRANTY',
  },
  {
    productId: 'prod-oud-nocturne',
    scriptEyebrow: 'Small-batch extrait',
    headline: 'NOCTURNE',
    subline: 'CRAFTED FOR EVENING RITUALS',
    statNumber: '90',
    statTop: 'Stoneware macerated',
    statBottom: 'DAYS AGED RESERVE',
  },
  {
    productId: 'prod-chrono-watch',
    scriptEyebrow: 'Sapphire horology',
    headline: 'CHRONO 39',
    subline: 'PRECISION EVERY SECOND',
    statNumber: '20',
    statTop: 'Anti-reflective sapphire',
    statBottom: 'ATM WATER SEAL',
  },
  {
    productId: 'prod-desk-lamp',
    scriptEyebrow: 'Studio architecture',
    headline: 'LUMEN',
    subline: 'SCULPTURAL WARM LIGHT',
    statNumber: '97',
    statTop: 'True color rendering',
    statBottom: 'CRI+ ILLUMINATION',
  },
];

export const HeroShowcase: React.FC<HeroShowcaseProps> = ({ products }) => {
  const { settings, addToCart } = useStore();
  const [activeIndex, setActiveIndex] = useState(0);

  const stageRef = useRef<HTMLElement | null>(null);
  const textGroupRef = useRef<HTMLDivElement | null>(null);
  const mediaGroupRef = useRef<HTMLDivElement | null>(null);
  const isFirstRenderRef = useRef(true);

  const slides = useMemo(() => {
    const resolved = HERO_SLIDE_CONFIG.map((meta) => {
      const match = products.find((p) => p.id === meta.productId);
      return match ? { product: match, meta } : null;
    }).filter((entry): entry is { product: Product; meta: HeroSlideMeta } => Boolean(entry));

    if (resolved.length > 0) return resolved;

    return products.slice(0, 4).map((p, idx) => ({
      product: p,
      meta: {
        productId: p.id,
        scriptEyebrow: HERO_SLIDE_CONFIG[idx % HERO_SLIDE_CONFIG.length].scriptEyebrow,
        headline: p.name.split(' ').slice(0, 2).join(' ').toUpperCase(),
        subline: p.categoryName.toUpperCase(),
        statNumber: String(idx + 1),
        statTop: 'Studio certified',
        statBottom: 'SOLIS ATELIER',
      },
    }));
  }, [products]);

  const total = slides.length;
  const safeIndex = total > 0 ? activeIndex % total : 0;
  const currentSlide = slides[safeIndex];

  const goNext = useCallback(() => {
    if (total <= 1) return;
    setActiveIndex((prev) => (prev + 1) % total);
  }, [total]);

  const goPrev = useCallback(() => {
    if (total <= 1) return;
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  // Smooth GSAP entrance and slide transitions
  useLayoutEffect(() => {
    const textEl = textGroupRef.current;
    const mediaEl = mediaGroupRef.current;
    if (!textEl || !mediaEl || !currentSlide) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const isInitial = isFirstRenderRef.current;
    isFirstRenderRef.current = false;

    const ctx = gsap.context(() => {
      const textTargets = gsap.utils.toArray<HTMLElement>(textEl.children);
      if (textTargets.length > 0) {
        gsap.fromTo(
          textTargets,
          { y: isInitial ? 22 : 14, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: isInitial ? 0.58 : 0.42,
            stagger: 0.055,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          }
        );
      }

      gsap.fromTo(
        mediaEl,
        { scale: isInitial ? 0.94 : 0.96, y: isInitial ? 20 : 12, opacity: 0 },
        {
          scale: 1,
          y: 0,
          opacity: 1,
          duration: isInitial ? 0.72 : 0.48,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        }
      );
    }, stageRef);

    return () => ctx.revert();
  }, [safeIndex, currentSlide]);

  // Keyboard arrow navigation when hero is focused
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        e.preventDefault();
        goNext();
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrev();
      }
    };
    el.addEventListener('keydown', onKeyDown);
    return () => el.removeEventListener('keydown', onKeyDown);
  }, [goNext, goPrev]);

  if (!currentSlide) return null;

  const { product, meta } = currentSlide;
  const effectivePrice = getEffectivePrice(product.price, product.salePrice);
  const discount = getDiscountPercentage(product.price, product.salePrice);

  return (
    <section
      ref={stageRef}
      tabIndex={0}
      aria-label="Featured Hero Showcase"
      className="relative overflow-hidden bg-gradient-to-br from-[#232221] via-[#141413] to-[#0A0A09] text-[#F8F7F4] focus:outline-none"
    >
      {/* Subtle Studio Diagonal Lighting & Sculptural Crimson-Bronze Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_72%_58%,rgba(192,40,58,0.42),rgba(154,107,56,0.16)_38%,transparent_68%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 right-[10%] w-[360px] sm:w-[540px] h-[280px] sm:h-[360px] rounded-full bg-gradient-to-tr from-[#B82038]/55 via-[#D8344B]/35 to-[#9A6B38]/25 blur-[55px]"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-12 sm:py-16 lg:py-20 min-h-[560px] lg:min-h-[640px] flex items-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Left Editorial Product Story, Price & CTA */}
          <div ref={textGroupRef} className="lg:col-span-6 space-y-5 z-10">
            <p className="font-display italic text-2xl sm:text-[2rem] text-[#F8F7F4] tracking-wide leading-none">
              {meta.scriptEyebrow}
            </p>

            <div>
              <h1 className="font-sans font-extrabold uppercase tracking-[-0.02em] leading-[0.95] text-[clamp(2.65rem,5.4vw,4.75rem)] text-[#D62E43] drop-shadow-[0_2px_18px_rgba(0,0,0,0.65)]">
                {meta.headline}
              </h1>
              <p className="mt-2.5 text-sm sm:text-base font-semibold uppercase tracking-[0.22em] text-white/95">
                {meta.subline}
              </p>
            </div>

            <p className="text-sm sm:text-[15px] text-neutral-300 leading-relaxed max-w-md line-clamp-2">
              {product.description}
            </p>

            {/* Bold Price Readout */}
            <div className="flex items-baseline gap-3 pt-1">
              <span className="font-mono-tabular text-2xl sm:text-[1.9rem] font-bold text-white">
                {formatPrice(effectivePrice, settings.currencySymbol)}
              </span>
              {discount && (
                <span className="font-mono-tabular text-sm line-through text-neutral-400">
                  {formatPrice(product.price, settings.currencySymbol)}
                </span>
              )}
            </div>

            {/* Primary Pill CTA + Quick Bag Button */}
            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <Link
                to={`/products/${product.slug}`}
                className="inline-flex items-center justify-center px-8 py-3 rounded-full bg-white text-[#141413] text-sm font-bold tracking-wide border-2 border-[#D62E43] hover:bg-[#D62E43] hover:text-white active:scale-[0.98] transition-all duration-200 shadow-[0_14px_32px_-12px_rgba(214,46,67,0.55)] whitespace-nowrap shrink-0"
              >
                Shop Now
              </Link>
              <button
                type="button"
                onClick={() => addToCart(product.id, 1)}
                disabled={product.stock <= 0}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-white/25 bg-white/[0.04] text-white text-xs font-medium uppercase tracking-[0.14em] hover:border-white hover:bg-white/10 active:scale-[0.98] transition-all duration-200 disabled:opacity-40 whitespace-nowrap shrink-0"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                {product.stock > 0 ? 'Add to Bag' : 'Sold Out'}
              </button>
            </div>

            {/* Bottom Assurance / Craftsmanship Callout */}
            <div className="pt-4 sm:pt-6 flex items-center gap-3 text-white/95">
              <span className="font-mono-tabular text-3xl sm:text-4xl font-extrabold leading-none">
                {meta.statNumber}
              </span>
              <div className="leading-tight">
                <p className="text-[11px] text-neutral-300">{meta.statTop}</p>
                <p className="text-xs font-bold uppercase tracking-[0.12em] text-white">
                  {meta.statBottom}
                </p>
              </div>
            </div>
          </div>

          {/* Right Product Showcase Visual */}
          <div className="lg:col-span-5 flex items-center justify-center">
            <Link
              to={`/products/${product.slug}`}
              aria-label={`View ${product.name}`}
              className="group relative w-full max-w-[460px] lg:max-w-none block"
            >
              <div
                ref={mediaGroupRef}
                className="relative aspect-[4/3.4] sm:aspect-[4/3.3] rounded-[28px] overflow-hidden border border-white/15 bg-[#121211] shadow-[0_36px_80px_-24px_rgba(0,0,0,0.9),0_0_90px_-30px_rgba(214,46,67,0.45)]"
              >
                <SafeImage
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/15 pointer-events-none" />
                <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-3 text-white">
                  <div className="min-w-0">
                    <p className="text-[10px] font-mono-tabular uppercase tracking-[0.16em] text-white/75">
                      {product.categoryName}
                    </p>
                    <p className="font-display text-lg sm:text-xl font-semibold truncate">
                      {product.name}
                    </p>
                  </div>
                  <span className="text-[11px] font-mono-tabular text-white/80 shrink-0">
                    {String(safeIndex + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
                  </span>
                </div>
              </div>
            </Link>
          </div>

          {/* Far-Right Vertical Slide Rail (Desktop) / Bottom Strip (Mobile & Tablet) */}
          <div className="lg:col-span-1 flex lg:flex-col items-center justify-center gap-3 sm:gap-4 z-10">
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous hero product"
              className="w-9 h-9 rounded-full flex items-center justify-center text-white/60 hover:text-white hover:bg-white/10 transition-colors"
            >
              <ChevronUp className="w-5 h-5 hidden lg:block" />
              <ChevronUp className="w-5 h-5 lg:hidden -rotate-90" />
            </button>

            <div className="flex lg:flex-col items-center gap-2 sm:gap-2.5">
              {slides.map((item, idx) => {
                const isActive = idx === safeIndex;
                return (
                  <button
                    key={item.product.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`Show hero product ${idx + 1}: ${item.product.name}`}
                    aria-current={isActive ? 'true' : undefined}
                    className={`w-7 h-7 rounded-full font-mono-tabular text-xs flex items-center justify-center transition-all ${
                      isActive
                        ? 'text-white font-bold scale-110 bg-white/12'
                        : 'text-neutral-500 hover:text-neutral-200'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={goNext}
              aria-label="Next hero product"
              className="w-9 h-9 rounded-full flex items-center justify-center text-white/60 hover:text-white hover:bg-white/10 transition-colors"
            >
              <ChevronDown className="w-5 h-5 hidden lg:block" />
              <ChevronDown className="w-5 h-5 lg:hidden -rotate-90" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
