import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowLeft, ArrowRight, ShoppingBag } from 'lucide-react';
import type { Product } from '../../types/store.ts';
import { useStore } from '../../context/StoreContext.tsx';
import { formatPrice, getDiscountPercentage, getEffectivePrice } from '../../lib/utils/format.ts';
import { SafeImage } from '../ui/SafeImage.tsx';

gsap.registerPlugin(Flip, ScrollTrigger);

interface FlipProductCarouselProps {
  products: Product[];
}

const LUXURY_BORDER_GRADIENTS = [
  'bg-gradient-to-br from-[#C69760]/85 via-[#F8F7F4]/25 to-[#7A5329]/75',
  'bg-gradient-to-br from-[#A6B1C2]/80 via-[#F8F7F4]/25 to-[#48505E]/75',
  'bg-gradient-to-br from-[#D69F6E]/85 via-[#C69760]/25 to-[#5E3A1E]/75',
  'bg-gradient-to-br from-[#B5B2A8]/80 via-[#F8F7F4]/20 to-[#525049]/75',
];

export const FlipProductCarousel: React.FC<FlipProductCarouselProps> = ({ products }) => {
  const { settings, addToCart } = useStore();

  const [orderedIds, setOrderedIds] = useState<string[]>(() => products.map((p) => p.id));
  const [viewportWidth, setViewportWidth] = useState<number>(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1280
  );
  const [isTransitioning, setIsTransitioning] = useState(false);

  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const flipStateRef = useRef<Flip.FlipState | null>(null);
  const directionRef = useRef<1 | -1>(1);
  const isAnimatingRef = useRef(false);
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);
  const didSwipeRef = useRef(false);
  const unlockTimerRef = useRef<number | null>(null);

  // Sync orderedIds cleanly when catalog updates (e.g. admin add/delete)
  useEffect(() => {
    setOrderedIds((prev) => {
      const incomingIds = products.map((p) => p.id);
      const validSet = new Set(incomingIds);
      const preserved = prev.filter((id) => validSet.has(id));
      const added = incomingIds.filter((id) => !preserved.includes(id));
      return [...preserved, ...added];
    });
  }, [products]);

  useEffect(() => {
    const onResize = () => setViewportWidth(window.innerWidth);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    return () => {
      if (unlockTimerRef.current !== null) {
        window.clearTimeout(unlockTimerRef.current);
      }
    };
  }, []);

  const visibleCount = useMemo(() => {
    const maxCount = products.length;
    if (viewportWidth >= 1024) return Math.min(4, maxCount);
    if (viewportWidth >= 640) return Math.min(2, maxCount);
    return Math.min(1, maxCount);
  }, [viewportWidth, products.length]);

  const orderedProducts = useMemo(() => {
    const map = new Map(products.map((p) => [p.id, p]));
    return orderedIds.map((id) => map.get(id)).filter((p): p is Product => Boolean(p));
  }, [products, orderedIds]);

  const originalIndexMap = useMemo(() => {
    const map = new Map<string, number>();
    products.forEach((p, idx) => map.set(p.id, idx));
    return map;
  }, [products]);

  // Polished initial scroll-entrance animation (scoped & cleaned up on unmount only)
  useEffect(() => {
    const wrapper = wrapperRef.current;
    const track = trackRef.current;
    if (!wrapper || !track || products.length === 0) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      const initialVisibleCards = Array.from(
        track.querySelectorAll<HTMLElement>('[data-flip-carousel-card]')
      ).slice(0, 4);

      if (initialVisibleCards.length === 0) return;

      gsap.from(initialVisibleCards, {
        y: 24,
        opacity: 0,
        duration: 0.65,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: wrapper,
          start: 'top 86%',
          once: true,
        },
      });
    }, wrapperRef);

    return () => ctx.revert();
  }, [products.length]);

  const triggerStep = useCallback(
    (dir: 1 | -1) => {
      if (isAnimatingRef.current || orderedIds.length <= 1) return;

      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (!prefersReduced && trackRef.current) {
        const cards = trackRef.current.querySelectorAll<HTMLElement>('[data-flip-carousel-card]');
        if (cards.length > 0) {
          flipStateRef.current = Flip.getState(cards);
          directionRef.current = dir;
          isAnimatingRef.current = true;
          setIsTransitioning(true);
        }
      }

      setOrderedIds((prev) => {
        if (prev.length <= 1) return prev;
        if (dir > 0) {
          const [first, ...rest] = prev;
          return [...rest, first];
        } else {
          const last = prev[prev.length - 1];
          return [last, ...prev.slice(0, -1)];
        }
      });
    },
    [orderedIds.length]
  );

  // Execute GSAP Flip transition immediately after orderedIds updates
  useLayoutEffect(() => {
    const state = flipStateRef.current;
    if (!state || !trackRef.current) return;
    flipStateRef.current = null;

    const dir = directionRef.current;

    if (unlockTimerRef.current !== null) {
      window.clearTimeout(unlockTimerRef.current);
    }

    // Safety fallback unlock in case Flip completes synchronously
    unlockTimerRef.current = window.setTimeout(() => {
      isAnimatingRef.current = false;
      setIsTransitioning(false);
    }, 750);

    Flip.from(state, {
      duration: 0.62,
      ease: 'power3.inOut',
      absolute: true,
      nested: true,
      prune: true,
      onEnter: (elements) =>
        gsap.fromTo(
          elements,
          { opacity: 0, scale: 0.9, x: dir * 44 },
          {
            opacity: 1,
            scale: 1,
            x: 0,
            duration: 0.56,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          }
        ),
      onLeave: (elements) =>
        gsap.to(elements, {
          opacity: 0,
          scale: 0.9,
          x: -dir * 44,
          duration: 0.42,
          ease: 'power2.in',
        }),
      onComplete: () => {
        if (unlockTimerRef.current !== null) {
          window.clearTimeout(unlockTimerRef.current);
          unlockTimerRef.current = null;
        }
        if (trackRef.current) {
          const allCards = trackRef.current.querySelectorAll<HTMLElement>(
            '[data-flip-carousel-card]'
          );
          gsap.set(allCards, { clearProps: 'transform,opacity' });
        }
        isAnimatingRef.current = false;
        setIsTransitioning(false);
      },
    });
  }, [orderedIds]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    swipeStartRef.current = { x: e.clientX, y: e.clientY };
    didSwipeRef.current = false;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!swipeStartRef.current) return;
    const dx = e.clientX - swipeStartRef.current.x;
    const dy = e.clientY - swipeStartRef.current.y;
    swipeStartRef.current = null;

    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      didSwipeRef.current = true;
      if (dx < 0) {
        triggerStep(1);
      } else {
        triggerStep(-1);
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      triggerStep(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      triggerStep(-1);
    }
  };

  if (products.length === 0) return null;

  return (
    <div
      ref={wrapperRef}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      aria-label="Featured Objects GSAP Flip Carousel"
      className="relative rounded-2xl bg-[#111110] text-[#F8F7F4] border border-white/10 p-5 sm:p-8 lg:p-10 shadow-2xl focus:outline-none select-none overflow-hidden"
    >
      {/* Subtle Ambient Warm Glow Behind Carousel Frame */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[540px] h-[220px] rounded-full bg-[#9A6B38]/12 blur-[100px]"
      />

      {/* Dashed Editorial Carousel Stage Frame */}
      <div
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => {
          swipeStartRef.current = null;
        }}
        className="relative rounded-2xl border border-dashed border-white/18 bg-[#0D0D0C]/70 p-4 sm:p-5 lg:p-6 touch-pan-y overflow-hidden"
      >
        <div
          ref={trackRef}
          className="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5"
        >
          {orderedProducts.map((product, slotIdx) => {
            const isVisible = slotIdx < visibleCount;
            const origIdx = originalIndexMap.get(product.id) ?? slotIdx;
            const gradientBorder =
              LUXURY_BORDER_GRADIENTS[origIdx % LUXURY_BORDER_GRADIENTS.length];
            const effectivePrice = getEffectivePrice(product.price, product.salePrice);
            const discount = getDiscountPercentage(product.price, product.salePrice);
            const itemNumber = String(origIdx + 1).padStart(2, '0');

            return (
              <div
                key={product.id}
                data-flip-carousel-card
                data-flip-id={`flip-carousel-${product.id}`}
                style={{ display: isVisible ? undefined : 'none' }}
                className={`group rounded-2xl p-[1.5px] ${gradientBorder} transition-shadow duration-300 shadow-[0_18px_40px_-20px_rgba(0,0,0,0.85)] hover:shadow-[0_24px_48px_-16px_rgba(198,151,96,0.28)]`}
              >
                <div className="h-full rounded-[15px] bg-[#141413] flex flex-col overflow-hidden">
                  {/* Top Editorial Bar */}
                  <div className="px-4 pt-4 pb-2 flex items-center justify-between gap-2 text-[10px] font-mono-tabular uppercase tracking-[0.08em] text-neutral-400">
                    <span className="truncate">{product.categoryName}</span>
                    <span className="text-[#C69760] shrink-0">
                      {itemNumber} / {String(products.length).padStart(2, '0')}
                    </span>
                  </div>

                  {/* Clickable Product Image & Title */}
                  <Link
                    to={`/products/${product.slug}`}
                    onClick={(e) => {
                      if (didSwipeRef.current) {
                        e.preventDefault();
                        didSwipeRef.current = false;
                      }
                    }}
                    className="flex-1 flex flex-col gap-3 px-4 pb-4 group/card"
                  >
                    <div className="relative aspect-[4/3.8] rounded-xl overflow-hidden bg-neutral-900 border border-white/8">
                      <SafeImage
                        src={product.image}
                        alt={product.name}
                        loading="lazy"
                        draggable={false}
                        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
                      <span className="absolute bottom-2.5 left-3 text-[10px] uppercase tracking-[0.14em] text-white/90 font-medium">
                        {product.stock > 0 ? 'In Stock' : 'Sold Out'} · {product.color}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <h3 className="font-display text-[1.15rem] sm:text-xl font-semibold text-[#F8F7F4] group-hover/card:text-[#C69760] transition-colors leading-snug line-clamp-2 min-h-[2.75rem]">
                        {product.name}
                      </h3>
                      <p className="text-xs text-neutral-400 line-clamp-1">{product.subtitle}</p>
                    </div>
                  </Link>

                  {/* Bottom Price & Quick Bag Action */}
                  <div className="px-4 py-3.5 border-t border-white/10 flex items-center justify-between gap-3 bg-black/25">
                    <div className="flex flex-col min-w-0 leading-tight">
                      <span className="font-mono-tabular text-sm font-medium text-[#F8F7F4] whitespace-nowrap">
                        {formatPrice(effectivePrice, settings.currencySymbol)}
                      </span>
                      {discount && (
                        <span className="font-mono-tabular text-[11px] line-through text-neutral-500 whitespace-nowrap mt-0.5">
                          {formatPrice(product.price, settings.currencySymbol)}
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        addToCart(product.id, 1);
                      }}
                      disabled={product.stock <= 0}
                      aria-label={`Add ${product.name} to bag`}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#F8F7F4] text-[#141413] text-[11px] font-medium hover:bg-[#C69760] transition-colors disabled:opacity-40 whitespace-nowrap shrink-0"
                    >
                      <ShoppingBag className="w-3 h-3" />
                      {product.stock > 0 ? 'Add' : 'Sold Out'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Centered Pill Navigation Controls (Previous & Next) */}
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => triggerStep(-1)}
          disabled={isTransitioning || products.length <= 1}
          aria-label="Previous products"
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full border border-white/25 bg-white/[0.03] text-xs font-medium tracking-wide text-[#F8F7F4] hover:border-[#C69760] hover:text-[#C69760] active:scale-95 transition-all disabled:opacity-50 whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Previous
        </button>

        <button
          type="button"
          onClick={() => triggerStep(1)}
          disabled={isTransitioning || products.length <= 1}
          aria-label="Next products"
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full border border-[#C69760]/70 bg-white/[0.06] text-xs font-medium tracking-wide text-[#F8F7F4] hover:border-[#C69760] hover:bg-[#C69760] hover:text-[#141413] active:scale-95 transition-all disabled:opacity-50 whitespace-nowrap shrink-0"
        >
          Next
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
