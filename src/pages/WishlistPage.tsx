import React from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { useStore } from '../context/StoreContext.tsx';
import { ProductCard } from '../components/products/ProductCard.tsx';
import { PageMeta } from '../components/ui/PageMeta.tsx';

export const WishlistPage: React.FC = () => {
  const { wishlist, products, settings } = useStore();
  const savedProducts = products.filter((p) => wishlist.includes(p.id));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
      <PageMeta
        title={`Saved Wishlist — ${settings.storeName}`}
        description="Your curated list of saved fragrances, acoustics, and objects."
      />

      <div className="border-b border-black/10 dark:border-white/10 pb-8 mb-10">
        <p className="text-xs text-[#6B6A66] dark:text-neutral-400 mb-2">Home / Wishlist</p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold">Saved Pieces</h1>
      </div>

      {savedProducts.length === 0 ? (
        <div className="py-20 text-center border border-black/10 dark:border-white/10 rounded-2xl bg-white/50 dark:bg-neutral-900/50">
          <Heart className="w-10 h-10 mx-auto mb-3 text-[#6B6A66] opacity-50" strokeWidth={1.25} />
          <h2 className="font-display text-3xl mb-2">No saved pieces yet</h2>
          <p className="text-sm text-[#6B6A66] dark:text-neutral-400 mb-6">
            Tap the heart icon on any object to keep it here for later.
          </p>
          <Link
            to="/shop"
            className="inline-flex px-6 py-3 rounded-lg bg-[#141413] dark:bg-[#F8F7F4] text-[#F8F7F4] dark:text-[#141413] text-sm font-medium"
          >
            Browse Catalog
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {savedProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
};
