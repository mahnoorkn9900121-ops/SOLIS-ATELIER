import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, MessageCircle, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useStore } from '../context/StoreContext.tsx';
import {
  buildWhatsAppOrderUrl,
  formatPrice,
  getEffectivePrice,
} from '../lib/utils/format.ts';
import type { OrderRecord } from '../types/store.ts';
import { SafeImage } from '../components/ui/SafeImage.tsx';
import { PageMeta } from '../components/ui/PageMeta.tsx';

export const CartPage: React.FC = () => {
  const {
    cart,
    products,
    settings,
    cartSubtotal,
    cartShipping,
    cartTotal,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    createOrderRecord,
    showToast,
  } = useStore();

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<{
    order: OrderRecord;
    whatsappUrl: string;
  } | null>(null);

  const handleWhatsAppCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;

    const order = createOrderRecord({
      customerName,
      customerPhone,
      customerAddress,
      notes,
    });
    if (!order) return;

    const whatsappUrl = buildWhatsAppOrderUrl({
      whatsappNumber: settings.whatsappNumber,
      storeName: settings.storeName,
      currencySymbol: settings.currencySymbol,
      orderNumber: order.orderNumber,
      customerName: order.customerName,
      customerPhone: order.customerPhone,
      customerAddress: order.customerAddress,
      notes: order.notes,
      items: order.items,
      subtotal: order.subtotal,
      shippingFee: order.shippingFee,
      total: order.total,
    });

    clearCart();
    setConfirmedOrder({ order, whatsappUrl });
    showToast(`Order ${order.orderNumber} prepared for WhatsApp.`);
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
  };

  if (confirmedOrder) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16">
        <PageMeta title={`Order Confirmed — ${settings.storeName}`} description="WhatsApp order summary." noIndex />
        <div className="rounded-2xl border border-black/10 dark:border-white/10 bg-white dark:bg-neutral-900 p-8 space-y-6">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-7 h-7 text-[#9A6B38] shrink-0" />
            <div>
              <p className="text-xs font-mono-tabular text-[#6B6A66] dark:text-neutral-400">
                {confirmedOrder.order.orderNumber}
              </p>
              <h1 className="font-display text-3xl font-semibold">
                Order Prepared for WhatsApp
              </h1>
            </div>
          </div>

          <p className="text-sm text-[#4A4945] dark:text-neutral-300 leading-relaxed">
            Your itemized order has been recorded. Send the pre-filled message in WhatsApp to confirm dispatch with our concierge team.
          </p>

          <div className="border-t border-b border-black/10 dark:border-white/10 py-4 space-y-2 text-sm">
            {confirmedOrder.order.items.map((item) => (
              <div key={item.productId} className="flex justify-between gap-4">
                <span>
                  {item.name} × {item.quantity}
                </span>
                <span className="font-mono-tabular">
                  {formatPrice(item.price * item.quantity, settings.currencySymbol)}
                </span>
              </div>
            ))}
            <div className="flex justify-between pt-2 border-t border-black/5 dark:border-white/5 font-semibold">
              <span>Total</span>
              <span className="font-mono-tabular">
                {formatPrice(confirmedOrder.order.total, settings.currencySymbol)}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <a
              href={confirmedOrder.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#141413] dark:bg-[#F8F7F4] text-[#F8F7F4] dark:text-[#141413] text-sm font-medium hover:bg-[#9A6B38] transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Open WhatsApp Order Message
            </a>
            <Link
              to="/shop"
              className="inline-flex items-center px-5 py-3 rounded-lg border border-black/15 dark:border-white/15 text-sm font-medium"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
      <PageMeta
        title={`Shopping Bag & Checkout — ${settings.storeName}`}
        description="Review your items and complete your order directly via WhatsApp."
      />

      <div className="border-b border-black/10 dark:border-white/10 pb-8 mb-10">
        <p className="text-xs text-[#6B6A66] dark:text-neutral-400 mb-2">Home / Shopping Bag</p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold">Shopping Bag</h1>
      </div>

      {cart.length === 0 ? (
        <div className="py-20 text-center border border-black/10 dark:border-white/10 rounded-2xl bg-white/50 dark:bg-neutral-900/50">
          <ShoppingBag className="w-10 h-10 mx-auto mb-3 text-[#6B6A66] opacity-50" strokeWidth={1.25} />
          <h2 className="font-display text-3xl mb-2">Your shopping bag is empty</h2>
          <p className="text-sm text-[#6B6A66] dark:text-neutral-400 mb-6">
            Discover small-batch fragrances, acoustic headphones, and architectural objects.
          </p>
          <Link
            to="/shop"
            className="inline-flex px-6 py-3 rounded-lg bg-[#141413] dark:bg-[#F8F7F4] text-[#F8F7F4] dark:text-[#141413] text-sm font-medium"
          >
            Explore Collection
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Bag Items */}
          <div className="lg:col-span-7 space-y-4">
            {cart.map((item) => {
              const product = products.find((p) => p.id === item.productId);
              if (!product) return null;
              const unitPrice = getEffectivePrice(product.price, product.salePrice);

              return (
                <div
                  key={product.id}
                  className="flex flex-col sm:flex-row gap-5 p-5 rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-neutral-900"
                >
                  <Link
                    to={`/products/${product.slug}`}
                    className="w-full sm:w-28 aspect-[4/3] rounded-lg overflow-hidden bg-[#ECEAE4] dark:bg-neutral-800 shrink-0"
                  >
                    <SafeImage
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                  </Link>
                  <div className="flex-1 flex flex-col justify-between gap-3">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-xs text-[#6B6A66] dark:text-neutral-400">
                          {product.categoryName}
                        </p>
                        <Link
                          to={`/products/${product.slug}`}
                          className="text-base font-semibold hover:underline"
                        >
                          {product.name}
                        </Link>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(product.id)}
                        aria-label={`Remove ${product.name}`}
                        className="p-1.5 text-[#6B6A66] hover:text-red-600 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <div className="inline-flex items-center border border-black/15 dark:border-white/15 rounded-lg">
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(product.id, item.quantity - 1)}
                          aria-label="Decrease quantity"
                          className="w-9 h-9 flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-3 text-sm font-mono-tabular">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(product.id, item.quantity + 1)}
                          aria-label="Increase quantity"
                          className="w-9 h-9 flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="text-right">
                        <p className="font-mono-tabular text-base font-semibold">
                          {formatPrice(unitPrice * item.quantity, settings.currencySymbol)}
                        </p>
                        <p className="text-xs font-mono-tabular text-[#6B6A66]">
                          {formatPrice(unitPrice, settings.currencySymbol)} each
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* WhatsApp Order Form */}
          <form
            onSubmit={handleWhatsAppCheckout}
            className="lg:col-span-5 p-6 sm:p-8 rounded-2xl border border-black/10 dark:border-white/10 bg-white dark:bg-neutral-900 space-y-5"
          >
            <h2 className="font-display text-2xl font-semibold">WhatsApp Checkout</h2>
            <p className="text-xs text-[#6B6A66] dark:text-neutral-400 leading-relaxed">
              Provide your delivery details below. Clicking Order on WhatsApp opens a pre-formatted message directly with our studio team.
            </p>

            <div className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Your name"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-black/15 dark:border-white/15 bg-transparent text-sm focus:outline-none focus:border-[#9A6B38]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Phone / WhatsApp Number</label>
                <input
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="+92 300 0000000"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-black/15 dark:border-white/15 bg-transparent text-sm focus:outline-none focus:border-[#9A6B38]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Delivery Address</label>
                <textarea
                  rows={2}
                  required
                  value={customerAddress}
                  onChange={(e) => setCustomerAddress(e.target.value)}
                  placeholder="Street, city, and landmark"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-black/15 dark:border-white/15 bg-transparent text-sm focus:outline-none focus:border-[#9A6B38]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Order Notes (Optional)</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Gift wrapping or preferred delivery window"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-black/15 dark:border-white/15 bg-transparent text-sm focus:outline-none focus:border-[#9A6B38]"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-black/10 dark:border-white/10 space-y-2 text-sm">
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

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-[#141413] dark:bg-[#F8F7F4] text-[#F8F7F4] dark:text-[#141413] text-sm font-medium hover:bg-[#9A6B38] dark:hover:bg-[#C69760] transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Order on WhatsApp
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
