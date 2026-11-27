import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext.tsx';
import { formatPrice, getEffectivePrice } from '../../lib/utils/format.ts';
import { SafeImage } from '../ui/SafeImage.tsx';

export const CartDrawer: React.FC = () => {
  const {
    cart,
    products,
    settings,
    cartOpen,
    setCartOpen,
    updateCartQuantity,
    removeFromCart,
    cartSubtotal,
    cartShipping,
    cartTotal,
  } = useStore();

  useEffect(() => {
    if (!cartOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCartOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [cartOpen, setCartOpen]);

  if (!cartOpen) return null;

  const remainingForFree = Math.max(0, settings.freeShippingThreshold - cartSubtotal);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) setCartOpen(false);
      }}
    >
      <aside
        aria-label="Shopping bag"
        className="w-full max-w-md h-full bg-[#F8F7F4] dark:bg-neutral-950 text-[#141413] dark:text-[#F8F7F4] border-l border-black/10 dark:border-white/10 shadow-2xl flex flex-col"
      >
        <div className="px-6 py-5 border-b border-black/10 dark:border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-4 h-4" />
            <h2 className="font-display text-2xl font-semibold">Shopping Bag</h2>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            aria-label="Close shopping bag"
            className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Free shipping threshold indicator */}
        <div className="px-6 py-3 bg-[#ECEAE4]/70 dark:bg-neutral-900 border-b border-black/5 dark:border-white/5 text-xs text-[#4A4945] dark:text-neutral-300">
          {remainingForFree === 0 && cartSubtotal > 0
            ? 'You qualify for complimentary tracked delivery.'
            : `Add ${formatPrice(remainingForFree, settings.currencySymbol)} more for complimentary delivery.`}
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="w-10 h-10 text-[#6B6A66] mb-3 opacity-50" strokeWidth={1.25} />
              <p className="font-display text-2xl mb-1">Your bag is empty</p>
              <p className="text-sm text-[#6B6A66] dark:text-neutral-400 mb-6">
                Explore our fragrances, wireless acoustics, and studio objects.
              </p>
              <Link
                to="/shop"
                onClick={() => setCartOpen(false)}
                className="px-5 py-2.5 rounded-lg bg-[#141413] dark:bg-[#F8F7F4] text-[#F8F7F4] dark:text-[#141413] text-sm font-medium"
              >
                Browse Catalog
              </Link>
            </div>
          ) : (
            cart.map((item) => {
              const product = products.find((p) => p.id === item.productId);
              if (!product) return null;
              const unitPrice = getEffectivePrice(product.price, product.salePrice);

              return (
                <div
                  key={item.productId}
                  className="flex gap-4 pb-5 border-b border-black/10 dark:border-white/10"
                >
                  <Link
                    to={`/products/${product.slug}`}
                    onClick={() => setCartOpen(false)}
                    className="w-20 h-20 rounded-lg overflow-hidden bg-[#ECEAE4] dark:bg-neutral-800 shrink-0"
                  >
                    <SafeImage
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                  </Link>
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        to={`/products/${product.slug}`}
                        onClick={() => setCartOpen(false)}
                        className="text-sm font-semibold hover:underline truncate"
                      >
                        {product.name}
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeFromCart(product.id)}
                        aria-label={`Remove ${product.name}`}
                        className="p-1 text-[#6B6A66] hover:text-red-600 transition-colors shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="text-xs text-[#6B6A66] dark:text-neutral-400">
                      {formatPrice(unitPrice, settings.currencySymbol)} each
                    </p>
                    <div className="flex items-center justify-between mt-2">
                      <div className="inline-flex items-center border border-black/15 dark:border-white/15 rounded-md">
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(product.id, item.quantity - 1)}
                          aria-label="Decrease quantity"
                          className="w-7 h-7 flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-2.5 text-xs font-mono-tabular">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(product.id, item.quantity + 1)}
                          aria-label="Increase quantity"
                          className="w-7 h-7 flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      <span className="font-mono-tabular text-sm font-medium">
                        {formatPrice(unitPrice * item.quantity, settings.currencySymbol)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {cart.length > 0 && (
          <div className="p-6 border-t border-black/10 dark:border-white/10 bg-white dark:bg-neutral-900 space-y-4">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#6B6A66] dark:text-neutral-400">
                <span>Subtotal</span>
                <span className="font-mono-tabular">
                  {formatPrice(cartSubtotal, settings.currencySymbol)}
                </span>
              </div>
              <div className="flex justify-between text-[#6B6A66] dark:text-neutral-400">
                <span>Shipping</span>
                <span className="font-mono-tabular">
                  {cartShipping === 0
                    ? 'Complimentary'
                    : formatPrice(cartShipping, settings.currencySymbol)}
                </span>
              </div>
              <div className="flex justify-between text-base font-semibold pt-2 border-t border-black/10 dark:border-white/10">
                <span>Total</span>
                <span className="font-mono-tabular">
                  {formatPrice(cartTotal, settings.currencySymbol)}
                </span>
              </div>
            </div>

            <Link
              to="/cart"
              onClick={() => setCartOpen(false)}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-lg bg-[#141413] dark:bg-[#F8F7F4] text-[#F8F7F4] dark:text-[#141413] text-sm font-medium hover:bg-[#9A6B38] dark:hover:bg-[#C69760] transition-colors"
            >
              Proceed to Checkout &amp; WhatsApp Order
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
};
