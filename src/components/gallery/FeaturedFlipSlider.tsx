import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, ShoppingBag } from 'lucide-react';
import type { Product } from '../../types/store.ts';
import { useStore } from '../../context/StoreContext.tsx';
import { formatPrice, getDiscountPercentage, getEffectivePrice } from '../../lib/utils/format.ts';
import { SafeImage } from '../ui/SafeImage.tsx';

gsap.registerPlugin(Flip);

interface FeaturedFlipSliderProps {
  products: Product[];
}

export const FeaturedFlipSlider: React.FC<FeaturedFlipSliderProps> = ({ products }) => {
  const { settings, addToCart } = useStore();
  const deckProducts = useMemo(() => {
    const featured = products.filter((p) => p.featured);
    const base = featured.length >= 3 ? featured : products;
    return base.slice(0, 5);
  }, [products]);

  const [orderIds, setOrderIds] = useState<string[]>(() => deckProducts.map((p) => p.id));
  const [imageIndex, setImageIndex] = useState(0);
  const [imageDir, setImageDir] = useState<1 | -1>(1);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const activeImageStageRef = useRef<HTMLDivElement | null>(null);
  const flipStateRef = useRef<Flip.FlipState | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const didSwipeRef = useRef(false);
  const skipFirstImageAnimRef = useRef(true);

  useEffect(() => {
    setOrderIds(deckProducts.map((p) => p.id));
  }, [deckProducts]);

  const orderedProducts = useMemo(() => {
    const map = new Map(deckProducts.map((p) => [p.id, p]));
    return orderIds.map((id) => map.get(id)).filter((p): p is Product => Boolean(p));
  }, [deckProducts, orderIds]);

  const activeProduct = orderedProducts[0] || deckProducts[0];
  const activeOriginalIndex = activeProduct
    ? deckProducts.findIndex((p) => p.id === activeProduct.id)
    : 0;

  const activeGallery = useMemo(() => {
    if (!activeProduct) return [];
    const list =
      Array.isArray(activeProduct.gallery) && activeProduct.gallery.length > 0
        ? activeProduct.gallery
        : [activeProduct.image];
    return list;
  }, [activeProduct]);

  // Reset image index cleanly when switching to a different product
  useEffect(() => {
    setImageIndex(0);
    skipFirstImageAnimRef.current = true;
  }, [activeProduct?.id]);

  // GSAP Flip transition when cycling between featured products
  const captureFlipState = () => {
    if (!containerRef.current) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;
    const cards = containerRef.current.querySelectorAll('[data-flip-card]');
    if (cards.length > 0) {
      flipStateRef.current = Flip.getState(cards);
    }
  };

  useLayoutEffect(() => {
    const state = flipStateRef.current;
    if (!state || !containerRef.current) return;
    flipStateRef.current = null;

    Flip.from(state, {
      duration: 0.58,
      ease: 'power3.inOut',
      absolute: true,
      nested: true,
      simple: true,
    });
  }, [orderIds]);

  // GSAP smooth transition when changing the active product's gallery image
  useLayoutEffect(() => {
    if (skipFirstImageAnimRef.current) {
      skipFirstImageAnimRef.current = false;
      return;
    }
    const el = activeImageStageRef.current;
    if (!el) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        {
          opacity: 0.45,
          scale: 1.04,
          x: imageDir * 22,
        },
        {
          opacity: 1,
          scale: 1,
          x: 0,
          duration: 0.44,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        }
      );
    }, activeImageStageRef);

    return () => ctx.revert();
  }, [imageIndex, imageDir]);

  const handleNextProduct = () => {
    if (orderedProducts.length <= 1) return;
    captureFlipState();
    setOrderIds((prev) => {
      const [first, ...rest] = prev;
      return [...rest, first];
    });
  };

  const handlePrevProduct = () => {
    if (orderedProducts.length <= 1) return;
    captureFlipState();
    setOrderIds((prev) => {
      const last = prev[prev.length - 1];
      return [last, ...prev.slice(0, -1)];
    });
  };

  const handleSelectCard = (id: string) => {
    if (id === orderIds[0]) return;
    captureFlipState();
    setOrderIds((prev) => {
      const idx = prev.indexOf(id);
      if (idx === -1) return prev;
      return [...prev.slice(idx), ...prev.slice(0, idx)];
    });
  };

  const goToImage = (nextIdx: number, dir: 1 | -1) => {
    if (activeGallery.length <= 1) return;
    const wrapped = (nextIdx + activeGallery.length) % activeGallery.length;
    setImageDir(dir);
    setImageIndex(wrapped);
  };

  const handleNextImage = () => goToImage(imageIndex + 1, 1);
  const handlePrevImage = () => goToImage(imageIndex - 1, -1);

  const handleFrontImageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (didSwipeRef.current) {
      didSwipeRef.current = false;
      return;
    }
    if (activeGallery.length <= 1) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    // Left 40% navigates to previous image; center & right 60% navigates to next image
    if (clickX < rect.width * 0.4) {
      handlePrevImage();
    } else {
      handleNextImage();
    }
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length !== 1) return;
    touchStartRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
    };
    didSwipeRef.current = false;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!touchStartRef.current || e.changedTouches.length === 0) return;
    const dx = e.changedTouches[0].clientX - touchStartRef.current.x;
    const dy = e.changedTouches[0].clientY - touchStartRef.current.y;
    touchStartRef.current = null;

    if (Math.abs(dx) > 35 && Math.abs(dx) > Math.abs(dy)) {
      didSwipeRef.current = true;
      if (dx < 0) {
        handleNextImage();
      } else {
        handlePrevImage();
      }
    }
  };

  if (!activeProduct) return null;

  const effectivePrice = getEffectivePrice(activeProduct.price, activeProduct.salePrice);
  const discount = getDiscountPercentage(activeProduct.price, activeProduct.salePrice);
  const currentImageSrc = activeGallery[imageIndex] || activeProduct.image;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
      {/* Stacked GSAP Flip Deck + Interactive Product Image Gallery */}
      <div className="lg:col-span-6 space-y-4">
        <div
          ref={containerRef}
          className="relative mx-auto w-full max-w-[440px] aspect-[4/4.6] select-none"
        >
          {orderedProducts.map((product, stackIndex) => {
            const isFront = stackIndex === 0;
            const translateX = stackIndex * 16;
            const translateY = stackIndex * 10;
            const scale = 1 - stackIndex * 0.045;
            const zIndex = orderedProducts.length - stackIndex;
            const opacity = Math.max(0.35, 1 - stackIndex * 0.16);
            const displayIndex = String(
              deckProducts.findIndex((p) => p.id === product.id) + 1
            ).padStart(2, '0');

            return (
              <div
                key={product.id}
                data-flip-card={product.id}
                data-flip-id={`featured-deck-${product.id}`}
                onClick={
                  isFront
                    ? handleFrontImageClick
                    : () => handleSelectCard(product.id)
                }
                onTouchStart={isFront ? handleTouchStart : undefined}
                onTouchEnd={isFront ? handleTouchEnd : undefined}
                style={{
                  transform: `translate3d(${translateX}px, ${translateY}px, 0) scale(${scale})`,
                  zIndex,
                  opacity,
                  transformOrigin: 'center center',
                }}
                className={`group absolute inset-0 rounded-2xl overflow-hidden border border-black/10 dark:border-white/10 bg-[#ECEAE4] dark:bg-neutral-900 shadow-lg touch-pan-y ${
                  isFront ? 'cursor-pointer' : 'cursor-pointer hover:brightness-95'
                }`}
              >
                {isFront ? (
                  <div ref={activeImageStageRef} className="w-full h-full">
                    <SafeImage
                      src={currentImageSrc}
                      alt={`${product.name} — image ${imageIndex + 1} of ${activeGallery.length}`}
                      className="w-full h-full object-cover"
                      draggable={false}
                    />
                  </div>
                ) : (
                  <SafeImage
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover"
                    draggable={false}
                  />
                )}

                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent pointer-events-none" />

                {/* Top Index & Image Counter */}
                <div className="absolute top-4 left-4 right-4 flex items-center justify-between text-white/90 text-xs font-mono-tabular pointer-events-none">
                  <span>
                    {isFront && activeGallery.length > 1
                      ? `IMG ${String(imageIndex + 1).padStart(2, '0')}/${String(
                          activeGallery.length
                        ).padStart(2, '0')}`
                      : displayIndex}
                  </span>
                  <span>{product.categoryName}</span>
                </div>

                {/* Front Image Prev / Next Arrow Buttons */}
                {isFront && activeGallery.length > 1 && (
                  <div className="absolute inset-x-3 top-1/2 -translate-y-1/2 flex items-center justify-between pointer-events-none">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handlePrevImage();
                      }}
                      aria-label="Previous image of selected product"
                      className="pointer-events-auto w-9 h-9 rounded-full bg-black/55 hover:bg-black/80 text-white backdrop-blur-sm flex items-center justify-center transition-opacity duration-200 opacity-90 sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleNextImage();
                      }}
                      aria-label="Next image of selected product"
                      className="pointer-events-auto w-9 h-9 rounded-full bg-black/55 hover:bg-black/80 text-white backdrop-blur-sm flex items-center justify-center transition-opacity duration-200 opacity-90 sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                )}

                {isFront && (
                  <Link
                    to={`/products/${product.slug}`}
                    onClick={(e) => e.stopPropagation()}
                    className="absolute bottom-5 left-5 right-5 text-white group/link"
                  >
                    <p className="text-xs text-white/75 mb-1">
                      {product.stock > 0 ? 'In Stock' : 'Sold Out'} · {product.color}
                    </p>
                    <div className="flex items-end justify-between gap-4">
                      <h3 className="font-display text-2xl sm:text-3xl font-semibold leading-tight group-hover/link:underline">
                        {product.name}
                      </h3>
                      <span className="font-mono-tabular text-sm whitespace-nowrap shrink-0">
                        {formatPrice(
                          getEffectivePrice(product.price, product.salePrice),
                          settings.currencySymbol
                        )}
                      </span>
                    </div>
                  </Link>
                )}
              </div>
            );
          })}
        </div>

        {/* Synchronized Thumbnail Strip & Image Controls for Active Product */}
        {activeGallery.length > 1 && (
          <div className="mx-auto max-w-[440px] flex items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-2 overflow-x-auto">
              {activeGallery.map((imgSrc, idx) => {
                const selected = idx === imageIndex;
                return (
                  <button
                    key={`${activeProduct.id}-thumb-${idx}`}
                    type="button"
                    onClick={() => goToImage(idx, idx >= imageIndex ? 1 : -1)}
                    aria-label={`Select image ${idx + 1} for ${activeProduct.name}`}
                    aria-current={selected ? 'true' : undefined}
                    className={`w-14 h-11 rounded-lg overflow-hidden border-2 transition-all duration-200 shrink-0 ${
                      selected
                        ? 'border-[#9A6B38] opacity-100'
                        : 'border-transparent opacity-60 hover:opacity-100'
                    }`}
                  >
                    <SafeImage
                      src={imgSrc}
                      alt={`${activeProduct.name} thumbnail ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                );
              })}
            </div>
            <span className="text-xs font-mono-tabular text-[#6B6A66] dark:text-neutral-400 shrink-0">
              {String(imageIndex + 1).padStart(2, '0')} /{' '}
              {String(activeGallery.length).padStart(2, '0')}
            </span>
          </div>
        )}
      </div>

      {/* Active Product Information & Deck Controls */}
      <div className="lg:col-span-6 flex flex-col justify-center">
        <div className="flex items-center justify-between border-b border-black/10 dark:border-white/10 pb-4 mb-6">
          <span className="text-xs font-mono-tabular tracking-wider text-[#6B6A66] dark:text-neutral-400">
            {String(activeOriginalIndex + 1).padStart(2, '0')} /{' '}
            {String(deckProducts.length).padStart(2, '0')} · {activeProduct.categoryName}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrevProduct}
              aria-label="Previous featured product"
              className="w-10 h-10 rounded-full border border-black/15 dark:border-white/15 flex items-center justify-center hover:bg-[#141413] hover:text-[#F8F7F4] dark:hover:bg-[#F8F7F4] dark:hover:text-[#141413] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleNextProduct}
              aria-label="Next featured product"
              className="w-10 h-10 rounded-full border border-black/15 dark:border-white/15 flex items-center justify-center hover:bg-[#141413] hover:text-[#F8F7F4] dark:hover:bg-[#F8F7F4] dark:hover:text-[#141413] transition-colors"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <h3 className="font-display text-3xl sm:text-4xl font-semibold text-[#141413] dark:text-[#F8F7F4] mb-2">
          {activeProduct.name}
        </h3>
        <p className="text-sm text-[#6B6A66] dark:text-neutral-400 mb-4">{activeProduct.subtitle}</p>
        <p className="text-[15px] leading-relaxed text-[#3F3E3B] dark:text-neutral-300 mb-6 max-w-xl">
          {activeProduct.description}
        </p>

        <div className="flex items-baseline gap-3 mb-7">
          <span className="font-mono-tabular text-2xl font-medium text-[#141413] dark:text-[#F8F7F4]">
            {formatPrice(effectivePrice, settings.currencySymbol)}
          </span>
          {discount && (
            <>
              <span className="font-mono-tabular text-sm line-through text-[#6B6A66] dark:text-neutral-500">
                {formatPrice(activeProduct.price, settings.currencySymbol)}
              </span>
              <span className="text-xs font-medium text-[#9A6B38]">Save {discount}%</span>
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              addToCart(activeProduct.id, 1);
            }}
            disabled={activeProduct.stock <= 0}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#141413] dark:bg-[#F8F7F4] text-[#F8F7F4] dark:text-[#141413] text-sm font-medium hover:bg-[#9A6B38] dark:hover:bg-[#C69760] dark:hover:text-[#141413] transition-colors disabled:opacity-40 whitespace-nowrap shrink-0"
          >
            <ShoppingBag className="w-4 h-4" />
            {activeProduct.stock > 0 ? 'Add to Bag' : 'Out of Stock'}
          </button>
          <Link
            to={`/products/${activeProduct.slug}`}
            onClick={(e) => e.stopPropagation()}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-black/15 dark:border-white/15 text-sm font-medium hover:border-[#141413] dark:hover:border-white transition-colors whitespace-nowrap shrink-0"
          >
            View Details
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Direct Featured Product Selector */}
        <div className="flex items-center gap-3 mt-8 pt-5 border-t border-black/10 dark:border-white/10 overflow-x-auto">
          {deckProducts.map((p, idx) => {
            const selected = p.id === activeProduct.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => handleSelectCard(p.id)}
                className={`text-xs font-mono-tabular px-2.5 py-1.5 rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  selected
                    ? 'bg-[#141413] text-[#F8F7F4] dark:bg-[#F8F7F4] dark:text-[#141413]'
                    : 'text-[#6B6A66] dark:text-neutral-400 hover:text-[#141413] dark:hover:text-white'
                }`}
              >
                {String(idx + 1).padStart(2, '0')} · {p.name.split(' ').slice(0, 2).join(' ')}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
