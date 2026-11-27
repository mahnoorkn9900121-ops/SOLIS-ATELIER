import React from 'react';
import { MessageCircle, ShoppingCart } from 'lucide-react';
import { useStore } from '../../context/StoreContext.tsx';
import { formatPrice, sanitizeWhatsappNumber } from '../../lib/utils/format.ts';
import type { OrderStatus } from '../../types/store.ts';

const ORDER_STATUSES: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
];

export const AdminOrdersPage: React.FC = () => {
  const { orders, settings, updateOrderStatus } = useStore();

  return (
    <div className="space-y-6">
      <div className="border-b border-black/10 dark:border-white/10 pb-6">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold">WhatsApp Orders</h1>
        <p className="text-sm text-[#6B6A66] dark:text-neutral-400 mt-1">
          Real customer orders initiated through your storefront WhatsApp checkout.
        </p>
      </div>

      {orders.length === 0 ? (
        <div className="py-20 text-center rounded-2xl border border-black/10 dark:border-white/10 bg-white dark:bg-neutral-900">
          <ShoppingCart className="w-10 h-10 mx-auto mb-3 text-[#6B6A66] opacity-50" strokeWidth={1.25} />
          <h2 className="font-display text-2xl mb-1">No orders recorded yet</h2>
          <p className="text-sm text-[#6B6A66] dark:text-neutral-400 max-w-md mx-auto">
            Orders appear here automatically when customers place an order through the Shopping Bag or product WhatsApp button.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const customerDigits = sanitizeWhatsappNumber(order.customerPhone || '');
            const replyUrl = customerDigits
              ? `https://wa.me/${customerDigits}?text=${encodeURIComponent(
                  `Hello ${order.customerName}, regarding your ${settings.storeName} order ${order.orderNumber}: status is currently ${order.status}.`
                )}`
              : null;

            return (
              <div
                key={order.id}
                className="p-6 rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-neutral-900 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-black/10 dark:border-white/10">
                  <div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono-tabular font-semibold">{order.orderNumber}</span>
                      <span className="text-xs text-[#6B6A66] dark:text-neutral-400">
                        {new Date(order.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-sm font-medium mt-1">
                      {order.customerName}
                      {order.customerPhone ? ` · ${order.customerPhone}` : ''}
                    </p>
                    {order.customerAddress && (
                      <p className="text-xs text-[#6B6A66] dark:text-neutral-400 mt-0.5">
                        {order.customerAddress}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-3">
                    <select
                      aria-label={`Order status for ${order.orderNumber}`}
                      value={order.status}
                      onChange={(e) =>
                        updateOrderStatus(order.id, e.target.value as OrderStatus)
                      }
                      className="px-3 py-2 rounded-lg border border-black/15 dark:border-white/15 bg-transparent text-xs font-medium"
                    >
                      {ORDER_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>

                    {replyUrl && (
                      <a
                        href={replyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#141413] dark:bg-[#F8F7F4] text-[#F8F7F4] dark:text-[#141413] text-xs font-medium whitespace-nowrap shrink-0"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        WhatsApp Customer
                      </a>
                    )}
                  </div>
                </div>

                <div className="space-y-1.5 text-sm">
                  {order.items.map((item) => (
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
                    <span>Order Total</span>
                    <span className="font-mono-tabular">
                      {formatPrice(order.total, settings.currencySymbol)}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
