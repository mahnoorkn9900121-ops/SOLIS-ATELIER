import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
import { ArrowRight, Maximize2, ShoppingBag, X } from 'lucide-react';
import type { Product } from '../../types/store.ts';
import { useStore } from '../../context/StoreContext.tsx';
import { formatPrice, getDiscountPercentage, getEffectivePrice } from '../../lib/utils/format.ts';
import { SafeImage } from '../ui/SafeImage.tsx';

gsap.registerPlugin(Flip);

interface FlipModalGalleryProps {
  products: Product[];
}

export const FlipModalGallery: React.FC<FlipModalGalleryProps> = ({ products }) => {
  const { settings, addToCart } = useStore();
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);
  const modalBackdropRef = useRef<HTMLDivElement | null>(null);
  const modalImageWrapRef = useRef<HTMLDivElement | null>(null);
  const modalMetaRef = useRef<HTMLDivElement | null>(null);
  const pendingFlipRef = useRef<Flip.FlipState | null>(null);

  const galleryItems = products.slice(0, 6);

  const openModal = (product: Product, sourceEl: HTMLElement | null) => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (sourceEl && !prefersReduced) {
      pendingFlipRef.current = Flip.getState(sourceEl);
    }
    setSelectedProduct(product);
  };

  const closeModal = () => {
    setSelectedProduct(null);
  };

  useEffect(() => {
    if (!selectedProduct) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeModal();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedProduct]);

  useLayoutEffect(() => {
    if (!selectedProduct || !modalImageWrapRef.current) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const state = pendingFlipRef.current;
    pendingFlipRef.current = null;

    if (prefersReduced) return;

    if (modalBackdropRef.current) {
      gsap.fromTo(
        modalBackdropRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.25, ease: 'power2.out' }
      );
    }

    if (state) {
      Flip.from(state, {
        targets: modalImageWrapRef.current,
        duration: 0.48,
        ease: 'power3.inOut',
        scale: true,
      });
    } else {
      gsap.fromTo(
        modalImageWrapRef.current,
        { scale: 0.92, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.32, ease: 'power3.out' }
      );
    }

    if (modalMetaRef.current) {
      gsap.fromTo(
        modalMetaRef.current,
        { y: 16, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.35, delay: 0.14, ease: 'power2.out' }
      );
    }
  }, [selectedProduct]);

  const effectivePrice = selectedProduct
    ? getEffectivePrice(selectedProduct.price, selectedProduct.salePrice)
    : 0;
  const discount = selectedProduct
    ? getDiscountPercentage(selectedProduct.price, selectedProduct.salePrice)
    : null;

  return (
    <>
      <div
        ref={gridRef}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8"
      >
        {galleryItems.map((product) => {
          const price = getEffectivePrice(product.price, product.salePrice);
          return (
            <button
              key={product.id}
              type="button"
              onClick={(e) => {
                const imgWrap = e.currentTarget.querySelector('[data-flip-origin]') as HTMLElement | null;
                openModal(product, imgWrap);
              }}
              className="group text-left rounded-2xl overflow-hidden border border-black/10 dark:border-white/10 bg-white dark:bg-neutral-900 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:shadow-[0_18px_40px_-18px_rgba(20,20,19,0.22)] hover:border-black/20 dark:hover:border-white/20 focus-visible:outline-2 focus-visible:outline-[#9A6B38]"
            >
              <div
                data-flip-origin
                data-flip-id={`modal-gallery-${product.id}`}
                className="relative aspect-[4/3] overflow-hidden bg-[#ECEAE4] dark:bg-neutral-800"
              >
                <SafeImage
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                />
                <span className="absolute bottom-3 right-3 w-9 h-9 rounded-full bg-black/65 backdrop-blur-sm text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                  <Maximize2 className="w-4 h-4" />
                </span>
              </div>
              <div className="p-5 sm:p-6">
                <div className="text-[11px] uppercase tracking-[0.12em] text-[#6B6A66] dark:text-neutral-400 mb-1.5">
                  {product.categoryName} · {product.stock > 0 ? 'In Stock' : 'Sold Out'}
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="font-display text-lg font-semibold text-[#141413] dark:text-[#F8F7F4] group-hover:text-[#9A6B38] transition-colors truncate">
                    {product.name}
                  </h3>
                  <span className="font-mono-tabular text-[15px] text-[#141413] dark:text-[#F8F7F4] shrink-0">
                    {formatPrice(price, settings.currencySymbol)}
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Fullscreen Flip Modal */}
      {selectedProduct && (
        <div
          ref={modalBackdropRef}
          role="dialog"
          aria-modal="true"
          aria-label={selectedProduct.name}
          onClick={(e) => {
            if (e.target === e.currentTarget) closeModal();
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8 bg-black/75 backdrop-blur-md"
        >
          <div className="relative w-full max-w-4xl rounded-2xl overflow-hidden bg-[#F8F7F4] dark:bg-neutral-950 border border-black/10 dark:border-white/10 shadow-2xl grid grid-cols-1 md:grid-cols-12">
            <button
              type="button"
              onClick={closeModal}
              aria-label="Close product modal"
              className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-black/65 text-white hover:bg-black flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <div
              ref={modalImageWrapRef}
              data-flip-id={`modal-gallery-${selectedProduct.id}`}
              className="md:col-span-7 aspect-[4/3] md:aspect-auto md:min-h-[420px] bg-[#ECEAE4] dark:bg-neutral-900 overflow-hidden"
            >
              <SafeImage
                src={selectedProduct.image}
                alt={selectedProduct.name}
                className="w-full h-full object-cover"
              />
            </div>

            <div
              ref={modalMetaRef}
              className="md:col-span-5 p-6 sm:p-8 flex flex-col justify-between gap-6"
            >
              <div>
                <p className="text-xs text-[#6B6A66] dark:text-neutral-400 mb-2">
                  {selectedProduct.categoryName} · {selectedProduct.color} ·{' '}
                  {selectedProduct.stock > 0 ? `${selectedProduct.stock} in stock` : 'Sold Out'}
                </p>
                <h3 className="font-display text-3xl font-semibold text-[#141413] dark:text-[#F8F7F4] mb-2">
                  {selectedProduct.name}
                </h3>
                <p className="text-sm text-[#6B6A66] dark:text-neutral-400 mb-4">
                  {selectedProduct.subtitle}
                </p>

                <div className="flex items-baseline gap-3 mb-5">
                  <span className="font-mono-tabular text-xl font-medium text-[#141413] dark:text-[#F8F7F4]">
                    {formatPrice(effectivePrice, settings.currencySymbol)}
                  </span>
                  {discount && (
                    <span className="font-mono-tabular text-sm line-through text-[#6B6A66]">
                      {formatPrice(selectedProduct.price, settings.currencySymbol)}
                    </span>
                  )}
                </div>

                <p className="text-sm leading-relaxed text-[#3F3E3B] dark:text-neutral-300">
                  {selectedProduct.description}
                </p>
              </div>

              <div className="flex flex-col gap-2.5 pt-4 border-t border-black/10 dark:border-white/10">
                <button
                  type="button"
                  onClick={() => {
                    addToCart(selectedProduct.id, 1);
                    closeModal();
                  }}
                  disabled={selectedProduct.stock <= 0}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#141413] dark:bg-[#F8F7F4] text-[#F8F7F4] dark:text-[#141413] text-sm font-medium hover:bg-[#9A6B38] dark:hover:bg-[#C69760] transition-colors disabled:opacity-40"
                >
                  <ShoppingBag className="w-4 h-4" />
                  {selectedProduct.stock > 0 ? 'Add to Bag' : 'Out of Stock'}
                </button>
                <Link
                  to={`/products/${selectedProduct.slug}`}
                  onClick={closeModal}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg border border-black/15 dark:border-white/15 text-sm font-medium hover:border-[#141413] dark:hover:border-white transition-colors"
                >
                  View Product
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
