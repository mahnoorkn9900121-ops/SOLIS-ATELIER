import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Star } from 'lucide-react';
import type { Product } from '../../types/store.ts';
import { useStore } from '../../context/StoreContext.tsx';
import { formatPrice, getDiscountPercentage, getEffectivePrice } from '../../lib/utils/format.ts';
import { SafeImage } from '../ui/SafeImage.tsx';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { settings, addToCart, toggleWishlist, isInWishlist } = useStore();
  const saved = isInWishlist(product.id);
  const effectivePrice = getEffectivePrice(product.price, product.salePrice);
  const discount = getDiscountPercentage(product.price, product.salePrice);
  const secondaryImage =
    Array.isArray(product.gallery) && product.gallery.length > 1
      ? product.gallery.find((src) => src !== product.image)
      : undefined;

  return (
    <article className="group flex flex-col rounded-2xl overflow-hidden border border-black/10 dark:border-white/10 bg-white dark:bg-neutral-900 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:shadow-[0_18px_40px_-18px_rgba(20,20,19,0.22)] hover:border-black/20 dark:hover:border-white/20">
      <div className="relative aspect-[4/3] overflow-hidden bg-[#ECEAE4] dark:bg-neutral-800">
        <Link to={`/products/${product.slug}`} className="block w-full h-full">
          <SafeImage
            src={product.image}
            alt={product.name}
            loading="lazy"
            className={`w-full h-full object-cover transition-all duration-700 ease-out group-hover:scale-[1.04] ${
              secondaryImage ? 'group-hover:opacity-0' : ''
            }`}
          />
          {secondaryImage && (
            <SafeImage
              src={secondaryImage}
              alt={`${product.name} alternate view`}
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover opacity-0 scale-[1.04] transition-all duration-700 ease-out group-hover:opacity-100 group-hover:scale-100"
            />
          )}
        </Link>
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-white/92 dark:bg-neutral-900/92 backdrop-blur-sm border border-black/10 dark:border-white/15 flex items-center justify-center text-[#141413] dark:text-[#F8F7F4] hover:scale-105 active:scale-95 transition-transform shadow-sm"
        >
          <Heart
            className={`w-4 h-4 ${saved ? 'fill-[#9A6B38] text-[#9A6B38]' : ''}`}
            strokeWidth={1.65}
          />
        </button>
      </div>

      <div className="p-5 sm:p-6 flex flex-col flex-1 justify-between gap-4">
        <div>
          {/* Unboxed quiet metadata line (Zero-Pill discipline) */}
          <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-[0.12em] text-[#6B6A66] dark:text-neutral-400 mb-2">
            <span className="truncate">
              {product.categoryName}
              {discount ? ` · Save ${discount}%` : product.newArrival ? ' · New' : ''}
            </span>
            <span className="inline-flex items-center gap-1 font-mono-tabular shrink-0">
              <Star className="w-3 h-3 fill-[#9A6B38] text-[#9A6B38]" />
              {product.rating.toFixed(1)}
            </span>
          </div>

          <Link to={`/products/${product.slug}`} className="block group-hover:text-[#9A6B38] transition-colors">
            <h3 className="font-display text-xl sm:text-[1.35rem] font-semibold text-[#141413] dark:text-[#F8F7F4] leading-snug mb-1">
              {product.name}
            </h3>
          </Link>
          <p className="text-xs text-[#6B6A66] dark:text-neutral-400 line-clamp-1">
            {product.subtitle}
          </p>
        </div>

        <div className="pt-3.5 border-t border-black/8 dark:border-white/8 flex items-center justify-between gap-3">
          <div className="flex items-baseline gap-2 min-w-0">
            <span className="font-mono-tabular text-[15px] font-medium text-[#141413] dark:text-[#F8F7F4] whitespace-nowrap">
              {formatPrice(effectivePrice, settings.currencySymbol)}
            </span>
            {discount && (
              <span className="font-mono-tabular text-xs line-through text-[#6B6A66] dark:text-neutral-500 whitespace-nowrap">
                {formatPrice(product.price, settings.currencySymbol)}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => addToCart(product.id, 1)}
            disabled={product.stock <= 0}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#141413] dark:bg-[#F8F7F4] text-[#F8F7F4] dark:text-[#141413] text-xs font-medium tracking-wide hover:bg-[#9A6B38] dark:hover:bg-[#C69760] active:scale-[0.98] transition-all disabled:opacity-40 whitespace-nowrap shrink-0"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            {product.stock > 0 ? 'Add to Bag' : 'Sold Out'}
          </button>
        </div>
      </div>
    </article>
  );
};
