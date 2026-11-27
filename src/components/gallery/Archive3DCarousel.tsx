import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ArrowLeft, ArrowRight, ShoppingBag, Sparkles, X } from 'lucide-react';
import type { Product } from '../../types/store.ts';
import { useStore } from '../../context/StoreContext.tsx';
import { formatPrice, getDiscountPercentage, getEffectivePrice } from '../../lib/utils/format.ts';
import { SafeImage } from '../ui/SafeImage.tsx';

interface Archive3DCarouselProps {
  products: Product[];
}

function getCircularDelta(index: number, activeIndex: number, total: number): number {
  let delta = index - activeIndex;
  const half = total / 2;
  if (delta > half) delta -= total;
  if (delta < -half) delta += total;
  return delta;
}

export const Archive3DCarousel: React.FC<Archive3DCarouselProps> = ({ products }) => {
  const { settings, addToCart } = useStore();
  const [activeIndex, setActiveIndex] = useState(0);
  const [modalProduct, setModalProduct] = useState<Product | null>(null);
  const [viewportWidth, setViewportWidth] = useState<number>(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1280
  );

  const stageRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const prevDeltasRef = useRef<number[]>([]);
  const isFirstLayoutRef = useRef(true);
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);
  const didSwipeRef = useRef(false);
  const modalBoxRef = useRef<HTMLDivElement | null>(null);
  const gsapCtxRef = useRef<gsap.Context | null>(null);

  const total = products.length;

  useEffect(() => {
    gsapCtxRef.current = gsap.context(() => {}, stageRef);
    return () => {
      gsapCtxRef.current?.revert();
      gsapCtxRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (total > 0 && activeIndex >= total) {
      setActiveIndex(0);
    }
  }, [total, activeIndex]);

  useEffect(() => {
    const onResize = () => setViewportWidth(window.innerWidth);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const goNext = useCallback(() => {
    if (total <= 1) return;
    setActiveIndex((prev) => (prev + 1) % total);
  }, [total]);

  const goPrev = useCallback(() => {
    if (total <= 1) return;
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  // Close product inspection modal on Escape
  useEffect(() => {
    if (!modalProduct) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModalProduct(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalProduct]);

  // Subtle GSAP entrance on modal open
  useLayoutEffect(() => {
    if (!modalProduct || !modalBoxRef.current) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        modalBoxRef.current,
        { opacity: 0, y: 18, scale: 0.96 },
        { opacity: 1, y: 0, scale: 1, duration: 0.34, ease: 'power3.out' }
      );
    }, modalBoxRef);

    return () => ctx.revert();
  }, [modalProduct]);

  // GSAP 3D perspective card layout & smooth continuous transitions (never reverts active transforms mid-slide)
  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage || total === 0) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const immediate = isFirstLayoutRef.current || prefersReduced;
    isFirstLayoutRef.current = false;

    const isMobile = viewportWidth < 640;
    const isTablet = viewportWidth >= 640 && viewportWidth < 1024;

    const step1X = isMobile ? 150 : isTablet ? 215 : 270;
    const step2X = isMobile ? 260 : isTablet ? 375 : 490;
    const offscreenX = isMobile ? 370 : isTablet ? 520 : 680;

    const animateCards = () => {
      products.forEach((_, idx) => {
        const cardEl = cardRefs.current[idx];
        if (!cardEl) return;

        const delta = getCircularDelta(idx, activeIndex, total);
        const absDelta = Math.abs(delta);
        const prevDelta = prevDeltasRef.current[idx];

        let targetX = 0;
        let targetScale = 1;
        let targetRotateY = 0;
        let targetOpacity = 1;
        let targetZIndex = 30;

        if (delta === 0) {
          targetX = 0;
          targetScale = 1;
          targetRotateY = 0;
          targetOpacity = 1;
          targetZIndex = 40;
        } else if (absDelta === 1) {
          const sign = delta > 0 ? 1 : -1;
          targetX = sign * step1X;
          targetScale = isMobile ? 0.8 : 0.84;
          targetRotateY = sign * -14;
          targetOpacity = isMobile ? 0.34 : 0.56;
          targetZIndex = 30;
        } else if (absDelta === 2) {
          const sign = delta > 0 ? 1 : -1;
          targetX = sign * step2X;
          targetScale = isMobile ? 0.66 : 0.68;
          targetRotateY = sign * -22;
          targetOpacity = isMobile ? 0 : isTablet ? 0.2 : 0.26;
          targetZIndex = 20;
        } else {
          const sign = delta > 0 ? 1 : -1;
          targetX = sign * offscreenX;
          targetScale = 0.58;
          targetRotateY = sign * -28;
          targetOpacity = 0;
          targetZIndex = 10;
        }

        // Prevent wrap-around cards from flying across the center behind/over active cards
        const wrappedAround =
          !immediate && typeof prevDelta === 'number' && Math.abs(delta - prevDelta) > 2.5;

        cardEl.style.zIndex = String(targetZIndex);
        cardEl.style.pointerEvents =
          absDelta === 0 || absDelta === 1 || (!isMobile && absDelta === 2) ? 'auto' : 'none';
        cardEl.style.visibility = targetOpacity === 0 && immediate ? 'hidden' : 'visible';

        if (wrappedAround) {
          const entrySign = delta > 0 ? 1 : -1;
          gsap.killTweensOf(cardEl);
          gsap.set(cardEl, {
            xPercent: -50,
            yPercent: -50,
            transformPerspective: 1300,
            x: entrySign * offscreenX,
            scale: 0.58,
            rotateY: entrySign * -28,
            opacity: 0,
          });
        }

        if (immediate) {
          gsap.set(cardEl, {
            xPercent: -50,
            yPercent: -50,
            transformPerspective: 1300,
            x: targetX,
            scale: targetScale,
            rotateY: targetRotateY,
            opacity: targetOpacity,
          });
        } else {
          gsap.to(cardEl, {
            xPercent: -50,
            yPercent: -50,
            transformPerspective: 1300,
            x: targetX,
            scale: targetScale,
            rotateY: targetRotateY,
            opacity: targetOpacity,
            duration: 0.62,
            ease: 'power3.out',
            overwrite: 'auto',
            onComplete: () => {
              if (targetOpacity === 0 && cardEl) {
                cardEl.style.visibility = 'hidden';
              }
            },
          });
          if (targetOpacity > 0) {
            cardEl.style.visibility = 'visible';
          }
        }

        prevDeltasRef.current[idx] = delta;
      });
    };

    if (gsapCtxRef.current) {
      gsapCtxRef.current.add(animateCards);
    } else {
      animateCards();
    }
  }, [activeIndex, products, total, viewportWidth]);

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
        goNext();
      } else {
        goPrev();
      }
    }
  };

  const handleStageKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      goNext();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goPrev();
    }
  };

  if (total === 0) return null;

  const activeProduct = products[activeIndex] || products[0];
  const modalEffectivePrice = modalProduct
    ? getEffectivePrice(modalProduct.price, modalProduct.salePrice)
    : 0;
  const modalDiscount = modalProduct
    ? getDiscountPercentage(modalProduct.price, modalProduct.salePrice)
    : null;

  return (
    <div
      tabIndex={0}
      onKeyDown={handleStageKeyDown}
      aria-label="Continuous Archive 3D Product Carousel"
      className="relative focus:outline-none select-none"
    >
      {/* Subtle Ambient Warm Bronze Halo Behind Active Center Card */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[320px] sm:w-[460px] h-[340px] rounded-full bg-[#9A6B38]/14 blur-[95px]"
      />

      {/* 3D Perspective Stage */}
      <div
        ref={stageRef}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => {
          swipeStartRef.current = null;
        }}
        className="relative w-full h-[420px] sm:h-[455px] lg:h-[480px] overflow-hidden touch-pan-y"
      >
        {products.map((product, idx) => {
          const isCenter = idx === activeIndex;
          const effective = getEffectivePrice(product.price, product.salePrice);
          const discount = getDiscountPercentage(product.price, product.salePrice);
          const itemNumber = String(idx + 1).padStart(2, '0');

          return (
            <div
              key={product.id}
              ref={(el) => {
                cardRefs.current[idx] = el;
              }}
              role="button"
              tabIndex={isCenter ? 0 : -1}
              aria-label={
                isCenter
                  ? `Inspect ${product.name}`
                  : `Focus ${product.name} in archive carousel`
              }
              onClick={() => {
                if (didSwipeRef.current) {
                  didSwipeRef.current = false;
                  return;
                }
                if (isCenter) {
                  setModalProduct(product);
                } else {
                  setActiveIndex(idx);
                }
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  if (isCenter) {
                    setModalProduct(product);
                  } else {
                    setActiveIndex(idx);
                  }
                }
              }}
              style={{
                left: '50%',
                top: '50%',
              }}
              className={`group absolute w-[78vw] max-w-[320px] sm:w-[330px] sm:max-w-none lg:w-[360px] rounded-2xl overflow-hidden bg-[#141413] text-[#F8F7F4] cursor-pointer transition-[border-color] duration-300 ${
                isCenter
                  ? 'border border-[#C69760]/65 shadow-[0_24px_64px_-16px_rgba(0,0,0,0.85),0_0_38px_-12px_rgba(198,151,96,0.38)]'
                  : 'border border-white/12 shadow-[0_18px_40px_-20px_rgba(0,0,0,0.8)] hover:border-white/25'
              }`}
            >
              {/* Product Media */}
              <div className="relative aspect-[4/3.15] overflow-hidden bg-neutral-900">
                <SafeImage
                  src={product.image}
                  alt={product.name}
                  draggable={false}
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#141413] via-transparent to-black/30 pointer-events-none" />

                {/* Card Index & Minimal Decorative Hairline Accent */}
                <div className="absolute top-3.5 left-4 right-4 flex items-center justify-between text-[11px] font-mono-tabular tracking-[0.16em] text-white/80 pointer-events-none">
                  <span>
                    {itemNumber} / {String(total).padStart(2, '0')}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[#C69760]">
                    <Sparkles className="w-3 h-3" />
                    {product.stock > 0 ? 'In Stock' : 'Sold Out'}
                  </span>
                </div>
              </div>

              {/* Card Body */}
              <div className="p-5 sm:p-6 space-y-4">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.16em] text-neutral-400 mb-1.5 truncate">
                    {product.categoryName} · {product.color}
                  </p>
                  <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#F8F7F4] leading-snug truncate">
                    {product.name}
                  </h3>
                </div>

                <div className="pt-3.5 border-t border-white/10 flex items-center justify-between gap-3">
                  <div className="flex items-baseline gap-2 min-w-0">
                    <span className="font-mono-tabular text-base font-medium text-[#F8F7F4] whitespace-nowrap">
                      {formatPrice(effective, settings.currencySymbol)}
                    </span>
                    {discount && (
                      <span className="font-mono-tabular text-xs line-through text-neutral-500 whitespace-nowrap">
                        {formatPrice(product.price, settings.currencySymbol)}
                      </span>
                    )}
                  </div>

                  {isCenter ? (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        addToCart(product.id, 1);
                      }}
                      disabled={product.stock <= 0}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#F8F7F4] text-[#141413] text-xs font-medium tracking-wide hover:bg-[#C69760] transition-colors disabled:opacity-40 whitespace-nowrap shrink-0"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      {product.stock > 0 ? 'Add to Bag' : 'Sold Out'}
                    </button>
                  ) : (
                    <span className="text-[11px] uppercase tracking-[0.14em] text-neutral-400">
                      Preview
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom Center Navigation Controls (Prev / Counter / Next) */}
      <div className="mt-6 flex flex-col items-center gap-4">
        <div className="flex items-center justify-center gap-3 sm:gap-4">
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous product in archive"
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full border border-white/20 bg-white/[0.03] text-xs font-medium uppercase tracking-[0.14em] text-[#F8F7F4] hover:border-[#C69760] hover:bg-white/[0.08] active:scale-95 transition-all duration-200 whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Prev
          </button>

          <span className="px-2 font-mono-tabular text-xs tracking-[0.18em] text-neutral-400">
            {String(activeIndex + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
          </span>

          <button
            type="button"
            onClick={goNext}
            aria-label="Next product in archive"
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full border border-white/20 bg-white/[0.03] text-xs font-medium uppercase tracking-[0.14em] text-[#F8F7F4] hover:border-[#C69760] hover:bg-white/[0.08] active:scale-95 transition-all duration-200 whitespace-nowrap shrink-0"
          >
            Next
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <p className="text-xs text-neutral-400 text-center">
          Click <span className="text-[#F8F7F4]">{activeProduct.name}</span> to inspect details or
          drag side cards into focus
        </p>
      </div>

      {/* Quick Inspection Product Modal */}
      {modalProduct && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={modalProduct.name}
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalProduct(null);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8 bg-black/80 backdrop-blur-md"
        >
          <div
            ref={modalBoxRef}
            className="relative w-full max-w-4xl rounded-2xl overflow-hidden bg-[#141413] text-[#F8F7F4] border border-white/15 shadow-2xl grid grid-cols-1 md:grid-cols-12"
          >
            <button
              type="button"
              onClick={() => setModalProduct(null)}
              aria-label="Close product modal"
              className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-black/65 border border-white/15 text-white hover:bg-black flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="md:col-span-7 aspect-[4/3] md:aspect-auto md:min-h-[420px] bg-neutral-900 overflow-hidden">
              <SafeImage
                src={modalProduct.image}
                alt={modalProduct.name}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="md:col-span-5 p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div>
                <p className="text-[11px] uppercase tracking-[0.16em] text-neutral-400 mb-2">
                  {modalProduct.categoryName} · {modalProduct.color} ·{' '}
                  {modalProduct.stock > 0 ? `${modalProduct.stock} in stock` : 'Sold Out'}
                </p>
                <h3 className="font-display text-3xl font-semibold text-[#F8F7F4] mb-2">
                  {modalProduct.name}
                </h3>
                <p className="text-sm text-neutral-400 mb-4">{modalProduct.subtitle}</p>

                <div className="flex items-baseline gap-3 mb-5">
                  <span className="font-mono-tabular text-xl font-medium text-[#F8F7F4]">
                    {formatPrice(modalEffectivePrice, settings.currencySymbol)}
                  </span>
                  {modalDiscount && (
                    <span className="font-mono-tabular text-sm line-through text-neutral-500">
                      {formatPrice(modalProduct.price, settings.currencySymbol)}
                    </span>
                  )}
                </div>

                <p className="text-sm leading-relaxed text-neutral-300">
                  {modalProduct.description}
                </p>
              </div>

              <div className="flex flex-col gap-2.5 pt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => {
                    addToCart(modalProduct.id, 1);
                    setModalProduct(null);
                  }}
                  disabled={modalProduct.stock <= 0}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#F8F7F4] text-[#141413] text-sm font-medium hover:bg-[#C69760] transition-colors disabled:opacity-40"
                >
                  <ShoppingBag className="w-4 h-4" />
                  {modalProduct.stock > 0 ? 'Add to Bag' : 'Out of Stock'}
                </button>
                <Link
                  to={`/products/${modalProduct.slug}`}
                  onClick={() => setModalProduct(null)}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg border border-white/20 text-sm font-medium text-[#F8F7F4] hover:border-[#C69760] transition-colors"
                >
                  View Full Product
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
