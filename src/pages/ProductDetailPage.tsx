import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Heart,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Star,
  Truck,
  ShieldCheck,
} from 'lucide-react';
import { useStore } from '../context/StoreContext.tsx';
import {
  buildWhatsAppOrderUrl,
  formatPrice,
  getDiscountPercentage,
  getEffectivePrice,
} from '../lib/utils/format.ts';
import { ProductImageGallery } from '../components/products/ProductImageGallery.tsx';
import { ProductCard } from '../components/products/ProductCard.tsx';
import { PageMeta } from '../components/ui/PageMeta.tsx';

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const {
    products,
    reviews,
    recentlyViewed,
    settings,
    addToCart,
    toggleWishlist,
    isInWishlist,
    trackRecentlyViewed,
    addProductReview,
    createOrderRecord,
  } = useStore();

  const product = useMemo(
    () => products.find((p) => p.slug === slug || p.id === slug),
    [products, slug]
  );

  const [quantity, setQuantity] = useState(1);
  const [reviewAuthor, setReviewAuthor] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  useEffect(() => {
    if (product) {
      trackRecentlyViewed(product.id);
      setQuantity(1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [product?.id, trackRecentlyViewed]);

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <PageMeta title={`Object Not Found — ${settings.storeName}`} description="Product not found." noIndex />
        <h1 className="font-display text-4xl font-semibold mb-3">Piece not found</h1>
        <p className="text-sm text-[#6B6A66] mb-6">
          This item may have been archived or moved to another collection.
        </p>
        <Link
          to="/shop"
          className="inline-flex px-5 py-2.5 rounded-lg bg-[#141413] dark:bg-[#F8F7F4] text-[#F8F7F4] dark:text-[#141413] text-sm font-medium"
        >
          Return to Shop
        </Link>
      </div>
    );
  }

  const effectivePrice = getEffectivePrice(product.price, product.salePrice);
  const discount = getDiscountPercentage(product.price, product.salePrice);
  const saved = isInWishlist(product.id);
  const productReviews = reviews.filter((r) => r.productId === product.id);
  const relatedProducts = products
    .filter((p) => p.id !== product.id && p.categoryId === product.categoryId)
    .slice(0, 3);
  const recentProducts = recentlyViewed
    .filter((id) => id !== product.id)
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p))
    .slice(0, 3);

  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description,
    image: product.image,
    offers: {
      '@type': 'Offer',
      priceCurrency: settings.currencySymbol,
      price: effectivePrice,
      availability:
        product.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
    },
  };

  const handleInstantWhatsApp = () => {
    const orderNumber = `SA-${Math.floor(1000 + Math.random() * 9000)}`;
    const subtotal = effectivePrice * quantity;
    const shippingFee =
      subtotal >= settings.freeShippingThreshold ? 0 : settings.standardShippingFee;
    const total = subtotal + shippingFee;

    const url = buildWhatsAppOrderUrl({
      whatsappNumber: settings.whatsappNumber,
      storeName: settings.storeName,
      currencySymbol: settings.currencySymbol,
      orderNumber,
      items: [
        {
          productId: product.id,
          name: product.name,
          price: effectivePrice,
          quantity,
          image: product.image,
        },
      ],
      subtotal,
      shippingFee,
      total,
    });
    // Record real order intent if customer initiates WhatsApp direct purchase
    addToCart(product.id, quantity);
    createOrderRecord({
      customerName: 'WhatsApp Quick Order',
      customerPhone: '',
      customerAddress: '',
      notes: `Direct order from ${product.name} page`,
    });
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewAuthor.trim() || !reviewComment.trim()) return;
    addProductReview(product.id, reviewAuthor, reviewRating, reviewComment);
    setReviewAuthor('');
    setReviewRating(5);
    setReviewComment('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-14">
      <PageMeta
        title={`${product.name} — ${settings.storeName}`}
        description={product.subtitle || product.description}
        structuredData={productSchema}
      />

      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="text-xs text-[#6B6A66] dark:text-neutral-400 mb-8 flex flex-wrap items-center gap-2">
        <Link to="/" className="hover:underline">
          Home
        </Link>
        <span>/</span>
        <Link to="/shop" className="hover:underline">
          Shop
        </Link>
        <span>/</span>
        <Link to={`/shop?category=${encodeURIComponent(product.categoryName.toLowerCase())}`} className="hover:underline">
          {product.categoryName}
        </Link>
        <span>/</span>
        <span className="text-[#141413] dark:text-[#F8F7F4]">{product.name}</span>
      </nav>

      {/* Main Contiguous Purchase Module */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        {/* Left: Sticky Product Media */}
        <div className="lg:col-span-7 lg:sticky lg:top-24">
          <ProductImageGallery
            images={
              Array.isArray(product.gallery) && product.gallery.length > 0
                ? product.gallery
                : [product.image]
            }
            alt={product.name}
          />
        </div>

        {/* Right: Details & Purchase Controls */}
        <div className="lg:col-span-5 space-y-6">
          <div>
            <div className="flex items-center justify-between text-xs text-[#6B6A66] dark:text-neutral-400 mb-2">
              <span>
                {product.categoryName} · {product.color}
              </span>
              <span className="inline-flex items-center gap-1 font-mono-tabular">
                <Star className="w-3.5 h-3.5 fill-[#9A6B38] text-[#9A6B38]" />
                {product.rating.toFixed(1)} ({product.reviewCount} reviews)
              </span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#141413] dark:text-[#F8F7F4] mb-2">
              {product.name}
            </h1>
            <p className="text-sm text-[#6B6A66] dark:text-neutral-400">{product.subtitle}</p>
          </div>

          <div className="flex items-baseline gap-3 pb-5 border-b border-black/10 dark:border-white/10">
            <span className="font-mono-tabular text-2xl font-semibold">
              {formatPrice(effectivePrice, settings.currencySymbol)}
            </span>
            {discount && (
              <>
                <span className="font-mono-tabular text-sm line-through text-[#6B6A66]">
                  {formatPrice(product.price, settings.currencySymbol)}
                </span>
                <span className="text-xs font-medium text-[#9A6B38]">Save {discount}%</span>
              </>
            )}
            <span className="ml-auto text-xs font-medium">
              {product.stock > 5
                ? 'In Stock'
                : product.stock > 0
                ? `Only ${product.stock} left`
                : 'Out of Stock'}
            </span>
          </div>

          <p className="text-[15px] leading-relaxed text-[#3F3E3B] dark:text-neutral-300">
            {product.description}
          </p>

          {/* Quantity & Actions */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center border border-black/15 dark:border-white/15 rounded-lg h-12">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="w-11 h-full flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-4 text-sm font-mono-tabular">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(Math.max(1, product.stock), q + 1))}
                  aria-label="Increase quantity"
                  className="w-11 h-full flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => addToCart(product.id, quantity)}
                disabled={product.stock <= 0}
                className="flex-1 h-12 inline-flex items-center justify-center gap-2 px-6 rounded-lg bg-[#141413] dark:bg-[#F8F7F4] text-[#F8F7F4] dark:text-[#141413] text-sm font-medium hover:bg-[#9A6B38] dark:hover:bg-[#C69760] transition-colors disabled:opacity-40"
              >
                <ShoppingBag className="w-4 h-4" />
                {product.stock > 0 ? 'Add to Bag' : 'Out of Stock'}
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
                className="w-12 h-12 rounded-lg border border-black/15 dark:border-white/15 flex items-center justify-center hover:border-[#9A6B38] transition-colors"
              >
                <Heart
                  className={`w-4 h-4 ${saved ? 'fill-[#9A6B38] text-[#9A6B38]' : ''}`}
                  strokeWidth={1.75}
                />
              </button>
            </div>

            <button
              type="button"
              onClick={handleInstantWhatsApp}
              disabled={product.stock <= 0}
              className="w-full h-12 inline-flex items-center justify-center gap-2 px-6 rounded-lg border border-black/15 dark:border-white/15 text-sm font-medium hover:border-[#141413] dark:hover:border-white transition-colors disabled:opacity-40"
            >
              <MessageCircle className="w-4 h-4 text-[#9A6B38]" />
              Order via WhatsApp
            </button>
          </div>

          {/* Specifications */}
          {product.specifications.length > 0 && (
            <div className="pt-6 border-t border-black/10 dark:border-white/10">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#6B6A66] dark:text-neutral-400 mb-3">
                Specifications
              </h2>
              <dl className="divide-y divide-black/10 dark:divide-white/10 text-sm">
                {product.specifications.map((spec) => (
                  <div key={spec.label} className="py-2.5 flex items-baseline justify-between gap-4">
                    <dt className="text-[#6B6A66] dark:text-neutral-400">{spec.label}</dt>
                    <dd className="font-mono-tabular text-right font-medium">{spec.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          {/* Shipping & Returns Assurance */}
          <div className="pt-4 space-y-2.5 text-xs text-[#4A4945] dark:text-neutral-400">
            <div className="flex items-start gap-2.5">
              <Truck className="w-4 h-4 shrink-0 mt-0.5 text-[#9A6B38]" />
              <span>{settings.shippingInfo}</span>
            </div>
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-[#9A6B38]" />
              <span>{settings.returnPolicy}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Customer Reviews Section */}
      <section className="mt-20 pt-14 border-t border-black/10 dark:border-white/10 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5">
          <h2 className="font-display text-3xl font-semibold mb-2">Client Impressions</h2>
          <p className="text-sm text-[#6B6A66] dark:text-neutral-400 mb-6">
            Share your experience with {product.name}.
          </p>

          <form onSubmit={handleReviewSubmit} className="space-y-4 p-6 rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-neutral-900">
            <div>
              <label className="block text-xs font-medium mb-1.5">Your Name</label>
              <input
                type="text"
                required
                value={reviewAuthor}
                onChange={(e) => setReviewAuthor(e.target.value)}
                placeholder="e.g. Ayesha Khan"
                className="w-full px-3.5 py-2.5 rounded-lg border border-black/15 dark:border-white/15 bg-transparent text-sm focus:outline-none focus:border-[#9A6B38]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium mb-1.5">Rating</label>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setReviewRating(star)}
                    aria-label={`Rate ${star} stars`}
                    className="p-1"
                  >
                    <Star
                      className={`w-5 h-5 ${
                        star <= reviewRating
                          ? 'fill-[#9A6B38] text-[#9A6B38]'
                          : 'text-[#6B6A66]/40'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1.5">Review</label>
              <textarea
                required
                rows={3}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="How does it perform in daily use?"
                className="w-full px-3.5 py-2.5 rounded-lg border border-black/15 dark:border-white/15 bg-transparent text-sm focus:outline-none focus:border-[#9A6B38]"
              />
            </div>

            <button
              type="submit"
              className="px-5 py-2.5 rounded-lg bg-[#141413] dark:bg-[#F8F7F4] text-[#F8F7F4] dark:text-[#141413] text-xs font-medium hover:bg-[#9A6B38] transition-colors"
            >
              Submit Review
            </button>
          </form>
        </div>

        <div className="lg:col-span-7 space-y-4">
          {productReviews.length === 0 ? (
            <div className="p-8 rounded-xl border border-black/10 dark:border-white/10 text-sm text-[#6B6A66] dark:text-neutral-400">
              No written impressions yet. Be the first to review this piece.
            </div>
          ) : (
            productReviews.map((rev) => (
              <div
                key={rev.id}
                className="p-6 rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-neutral-900"
              >
                <div className="flex items-center justify-between gap-4 mb-2">
                  <span className="font-semibold text-sm">{rev.author}</span>
                  <span className="inline-flex items-center gap-1 text-xs font-mono-tabular">
                    <Star className="w-3.5 h-3.5 fill-[#9A6B38] text-[#9A6B38]" />
                    {rev.rating}.0
                  </span>
                </div>
                <p className="text-sm text-[#3F3E3B] dark:text-neutral-300 leading-relaxed">
                  {rev.comment}
                </p>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-20 pt-14 border-t border-black/10 dark:border-white/10">
          <h2 className="font-display text-3xl font-semibold mb-8">Related Pieces</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Recently Viewed */}
      {recentProducts.length > 0 && (
        <section className="mt-16 pt-14 border-t border-black/10 dark:border-white/10">
          <h2 className="font-display text-3xl font-semibold mb-8">Recently Viewed</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {recentProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
