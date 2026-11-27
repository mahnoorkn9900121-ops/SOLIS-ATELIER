import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useStore } from '../context/StoreContext.tsx';
import { getEffectivePrice } from '../lib/utils/format.ts';
import { ProductCard } from '../components/products/ProductCard.tsx';
import { PageMeta } from '../components/ui/PageMeta.tsx';

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'rating' | 'newest';

export const ShopPage: React.FC = () => {
  const { products, categories, settings, hydrated } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialQuery = searchParams.get('q') || '';
  const initialCategory = searchParams.get('category') || 'all';
  const initialFilter = searchParams.get('filter') || '';

  const [query, setQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [onlySale, setOnlySale] = useState(initialFilter === 'sale');
  const [onlyNew, setOnlyNew] = useState(initialFilter === 'new');
  const [onlyBest, setOnlyBest] = useState(initialFilter === 'bestseller');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [maxPrice, setMaxPrice] = useState<number | null>(null);
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  useEffect(() => {
    setQuery(searchParams.get('q') || '');
    setSelectedCategory(searchParams.get('category') || 'all');
    const f = searchParams.get('filter') || '';
    setOnlySale(f === 'sale');
    setOnlyNew(f === 'new');
    setOnlyBest(f === 'bestseller');
  }, [searchParams]);

  const filteredProducts = useMemo(() => {
    const q = query.toLowerCase().trim();

    let list = products.filter((p) => {
      if (selectedCategory !== 'all') {
        const cat = categories.find((c) => c.slug === selectedCategory || c.id === selectedCategory);
        if (cat && p.categoryId !== cat.id) return false;
      }

      if (onlySale && !(typeof p.salePrice === 'number' && p.salePrice > 0 && p.salePrice < p.price)) {
        return false;
      }
      if (onlyNew && !p.newArrival) return false;
      if (onlyBest && !p.bestSeller) return false;
      if (inStockOnly && p.stock <= 0) return false;

      const effective = getEffectivePrice(p.price, p.salePrice);
      if (maxPrice !== null && effective > maxPrice) return false;

      if (q) {
        const haystack = [
          p.name,
          p.subtitle,
          p.description,
          p.categoryName,
          p.color,
          ...p.tags,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });

    list = [...list].sort((a, b) => {
      switch (sortBy) {
        case 'price-asc':
          return getEffectivePrice(a.price, a.salePrice) - getEffectivePrice(b.price, b.salePrice);
        case 'price-desc':
          return getEffectivePrice(b.price, b.salePrice) - getEffectivePrice(a.price, a.salePrice);
        case 'rating':
          return b.rating - a.rating;
        case 'newest':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        case 'featured':
        default:
          return Number(b.featured) - Number(a.featured);
      }
    });

    return list;
  }, [
    products,
    categories,
    selectedCategory,
    onlySale,
    onlyNew,
    onlyBest,
    inStockOnly,
    maxPrice,
    query,
    sortBy,
  ]);

  const resetFilters = () => {
    setQuery('');
    setSelectedCategory('all');
    setOnlySale(false);
    setOnlyNew(false);
    setOnlyBest(false);
    setInStockOnly(false);
    setMaxPrice(null);
    setSortBy('featured');
    setSearchParams({});
  };

  const hasActiveFilters =
    Boolean(query) ||
    selectedCategory !== 'all' ||
    onlySale ||
    onlyNew ||
    onlyBest ||
    inStockOnly ||
    maxPrice !== null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
      <PageMeta
        title={`Shop Catalog — ${settings.storeName}`}
        description="Browse our full curated collection of fine fragrances, acoustic hardware, horology, and architectural home objects."
      />

      {/* Page Heading */}
      <div className="border-b border-black/10 dark:border-white/10 pb-8 mb-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <p className="text-xs text-[#6B6A66] dark:text-neutral-400 mb-2">
            Home / Shop Catalog
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#141413] dark:text-[#F8F7F4]">
            The Collection
          </h1>
        </div>

        {/* Search & Sort Controls */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-[#6B6A66] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter by keyword, color..."
              className="w-full pl-10 pr-8 py-2.5 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-neutral-900 text-sm focus:outline-none focus:border-[#9A6B38]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6B6A66] hover:text-[#141413]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <select
            aria-label="Sort products"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="px-3.5 py-2.5 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-neutral-900 text-sm focus:outline-none focus:border-[#9A6B38]"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Highest Rated</option>
            <option value="newest">Newest Arrivals</option>
          </select>
        </div>
      </div>

      {/* Category & Attribute Filter Bar */}
      <div className="space-y-4 mb-10">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`px-4 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              selectedCategory === 'all'
                ? 'bg-[#141413] dark:bg-[#F8F7F4] text-[#F8F7F4] dark:text-[#141413]'
                : 'bg-[#ECEAE4]/70 dark:bg-neutral-900 text-[#4A4945] dark:text-neutral-300 hover:bg-[#ECEAE4]'
            }`}
          >
            All ({products.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.slug)}
              className={`px-4 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                selectedCategory === cat.slug || selectedCategory === cat.id
                  ? 'bg-[#141413] dark:bg-[#F8F7F4] text-[#F8F7F4] dark:text-[#141413]'
                  : 'bg-[#ECEAE4]/70 dark:bg-neutral-900 text-[#4A4945] dark:text-neutral-300 hover:bg-[#ECEAE4]'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span className="inline-flex items-center gap-1.5 text-[#6B6A66] dark:text-neutral-400">
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Refinements:
          </span>

          <button
            type="button"
            onClick={() => setOnlySale((v) => !v)}
            className={`px-3 py-1.5 rounded-md border transition-colors ${
              onlySale
                ? 'border-[#9A6B38] bg-[#9A6B38]/10 text-[#9A6B38] font-medium'
                : 'border-black/10 dark:border-white/10 hover:border-black/30'
            }`}
          >
            On Sale
          </button>

          <button
            type="button"
            onClick={() => setOnlyNew((v) => !v)}
            className={`px-3 py-1.5 rounded-md border transition-colors ${
              onlyNew
                ? 'border-[#9A6B38] bg-[#9A6B38]/10 text-[#9A6B38] font-medium'
                : 'border-black/10 dark:border-white/10 hover:border-black/30'
            }`}
          >
            New Arrivals
          </button>

          <button
            type="button"
            onClick={() => setOnlyBest((v) => !v)}
            className={`px-3 py-1.5 rounded-md border transition-colors ${
              onlyBest
                ? 'border-[#9A6B38] bg-[#9A6B38]/10 text-[#9A6B38] font-medium'
                : 'border-black/10 dark:border-white/10 hover:border-black/30'
            }`}
          >
            Best Sellers
          </button>

          <button
            type="button"
            onClick={() => setInStockOnly((v) => !v)}
            className={`px-3 py-1.5 rounded-md border transition-colors ${
              inStockOnly
                ? 'border-[#9A6B38] bg-[#9A6B38]/10 text-[#9A6B38] font-medium'
                : 'border-black/10 dark:border-white/10 hover:border-black/30'
            }`}
          >
            In Stock
          </button>

          <button
            type="button"
            onClick={() => setMaxPrice((prev) => (prev === 5000 ? null : 5000))}
            className={`px-3 py-1.5 rounded-md border transition-colors ${
              maxPrice === 5000
                ? 'border-[#9A6B38] bg-[#9A6B38]/10 text-[#9A6B38] font-medium'
                : 'border-black/10 dark:border-white/10 hover:border-black/30'
            }`}
          >
            Under {settings.currencySymbol} 5,000
          </button>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs underline underline-offset-4 text-[#6B6A66] hover:text-[#141413] dark:hover:text-white ml-1"
            >
              Reset all
            </button>
          )}
        </div>
      </div>

      {/* Results Grid or Skeleton */}
      {!hydrated ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="rounded-xl border border-black/10 dark:border-white/10 overflow-hidden bg-white dark:bg-neutral-900 animate-pulse"
            >
              <div className="aspect-[4/3] bg-[#ECEAE4] dark:bg-neutral-800" />
              <div className="p-5 space-y-3">
                <div className="h-3 w-24 bg-[#ECEAE4] dark:bg-neutral-800 rounded" />
                <div className="h-5 w-3/4 bg-[#ECEAE4] dark:bg-neutral-800 rounded" />
                <div className="h-4 w-1/2 bg-[#ECEAE4] dark:bg-neutral-800 rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="py-20 text-center border border-black/10 dark:border-white/10 rounded-2xl bg-white/50 dark:bg-neutral-900/50">
          <h2 className="font-display text-3xl mb-2">No matching pieces found</h2>
          <p className="text-sm text-[#6B6A66] dark:text-neutral-400 mb-6">
            Try clearing one of your active filters or searching a broader term.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="px-5 py-2.5 rounded-lg bg-[#141413] dark:bg-[#F8F7F4] text-[#F8F7F4] dark:text-[#141413] text-sm font-medium"
          >
            Show All Products
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
};
