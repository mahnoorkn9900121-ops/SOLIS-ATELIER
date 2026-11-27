import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { SafeImage } from '../ui/SafeImage.tsx';

interface ProductImageGalleryProps {
  images: string[];
  alt: string;
}

export const ProductImageGallery: React.FC<ProductImageGalleryProps> = ({ images, alt }) => {
  const safeImages = images.length > 0 ? images : [''];
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const didSwipeRef = useRef(false);
  const isFirstRenderRef = useRef(true);

  // Reset to first image when product changes
  useEffect(() => {
    setActiveIndex(0);
    isFirstRenderRef.current = true;
  }, [images.join('|')]);

  // Smooth GSAP image transition (fade + subtle scale + slide)
  useLayoutEffect(() => {
    if (isFirstRenderRef.current) {
      isFirstRenderRef.current = false;
      return;
    }
    const el = stageRef.current;
    if (!el) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        {
          opacity: 0.4,
          scale: 1.035,
          x: direction * 24,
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
    }, stageRef);

    return () => ctx.revert();
  }, [activeIndex, direction]);

  const goToIndex = (nextIdx: number, dir: 1 | -1) => {
    if (safeImages.length <= 1) return;
    const wrapped = (nextIdx + safeImages.length) % safeImages.length;
    setDirection(dir);
    setActiveIndex(wrapped);
  };

  const goNext = () => goToIndex(activeIndex + 1, 1);
  const goPrev = () => goToIndex(activeIndex - 1, -1);

  const handleImageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (didSwipeRef.current) {
      didSwipeRef.current = false;
      return;
    }
    if (safeImages.length <= 1) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    // Left 40% goes to previous image; center & right 60% advances to next image
    if (clickX < rect.width * 0.4) {
      goPrev();
    } else {
      goNext();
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
        goNext();
      } else {
        goPrev();
      }
    }
  };

  const activeSrc = safeImages[activeIndex] || safeImages[0];

  return (
    <div className="space-y-4">
      <div
        onClick={handleImageClick}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        role="region"
        aria-label={`${alt} image gallery`}
        className="group relative aspect-[4/3] rounded-2xl overflow-hidden border border-black/10 dark:border-white/10 bg-[#ECEAE4] dark:bg-neutral-900 select-none cursor-pointer touch-pan-y"
      >
        <div ref={stageRef} className="w-full h-full">
          <SafeImage
            src={activeSrc}
            alt={`${alt} — view ${activeIndex + 1} of ${safeImages.length}`}
            className="w-full h-full object-cover"
            draggable={false}
          />
        </div>

        {/* Subtle Top Counter */}
        {safeImages.length > 1 && (
          <div className="absolute top-4 left-4 pointer-events-none px-2.5 py-1 rounded-md bg-black/55 backdrop-blur-sm text-white text-xs font-mono-tabular">
            {String(activeIndex + 1).padStart(2, '0')} /{' '}
            {String(safeImages.length).padStart(2, '0')}
          </div>
        )}

        {/* Explicit Previous / Next Controls */}
        {safeImages.length > 1 && (
          <div className="absolute inset-y-0 left-3 right-3 flex items-center justify-between pointer-events-none">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goPrev();
              }}
              aria-label="Previous product image"
              className="pointer-events-auto w-10 h-10 rounded-full bg-black/55 hover:bg-black/80 text-white backdrop-blur-sm flex items-center justify-center transition-all duration-200 opacity-90 sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goNext();
              }}
              aria-label="Next product image"
              className="pointer-events-auto w-10 h-10 rounded-full bg-black/55 hover:bg-black/80 text-white backdrop-blur-sm flex items-center justify-center transition-all duration-200 opacity-90 sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        )}
      </div>

      {/* Synchronized Thumbnails */}
      {safeImages.length > 1 && (
        <div className="flex items-center gap-3 overflow-x-auto pb-1">
          {safeImages.map((imgUrl, idx) => {
            const isSelected = idx === activeIndex;
            return (
              <button
                key={`${imgUrl}-${idx}`}
                type="button"
                onClick={() => goToIndex(idx, idx >= activeIndex ? 1 : -1)}
                aria-label={`View image ${idx + 1}`}
                aria-current={isSelected ? 'true' : undefined}
                className={`relative w-20 h-16 rounded-lg overflow-hidden border-2 transition-all duration-200 shrink-0 ${
                  isSelected
                    ? 'border-[#9A6B38] opacity-100'
                    : 'border-transparent opacity-65 hover:opacity-100'
                }`}
              >
                <SafeImage
                  src={imgUrl}
                  alt={`${alt} thumbnail ${idx + 1}`}
                  className="w-full h-full object-cover"
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
