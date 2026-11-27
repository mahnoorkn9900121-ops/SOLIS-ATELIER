import type { OrderItemSnapshot } from '../../types/store.ts';

export function formatPrice(amount: number, currencySymbol = 'Rs.'): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `${currencySymbol} ${safe.toLocaleString('en-US')}`;
}

export function getEffectivePrice(price: number, salePrice?: number | null): number {
  if (typeof salePrice === 'number' && salePrice > 0 && salePrice < price) {
    return salePrice;
  }
  return price;
}

export function getDiscountPercentage(price: number, salePrice?: number | null): number | null {
  if (typeof salePrice === 'number' && salePrice > 0 && salePrice < price && price > 0) {
    return Math.round(((price - salePrice) / price) * 100);
  }
  return null;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export function sanitizeExternalUrl(url: string | undefined | null): string {
  if (!url) return '';
  const trimmed = url.trim();
  if (trimmed.startsWith('/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
  } catch {
    return '';
  }
  return '';
}

export function sanitizeWhatsappNumber(raw: string): string {
  return raw.replace(/[^\d]/g, '');
}

export function buildWhatsAppOrderUrl(params: {
  whatsappNumber: string;
  storeName: string;
  currencySymbol: string;
  orderNumber: string;
  customerName?: string;
  customerPhone?: string;
  customerAddress?: string;
  notes?: string;
  items: OrderItemSnapshot[];
  subtotal: number;
  shippingFee: number;
  total: number;
}): string {
  const phone = sanitizeWhatsappNumber(params.whatsappNumber);
  const lines: string[] = [
    `Hello ${params.storeName}, I would like to place an order (${params.orderNumber}):`,
    '',
  ];

  params.items.forEach((item, index) => {
    lines.push(
      `${index + 1}. ${item.name} × ${item.quantity} — ${formatPrice(
        item.price * item.quantity,
        params.currencySymbol
      )}`
    );
  });

  lines.push('');
  lines.push(`Subtotal: ${formatPrice(params.subtotal, params.currencySymbol)}`);
  lines.push(
    `Shipping: ${
      params.shippingFee === 0
        ? 'Complimentary'
        : formatPrice(params.shippingFee, params.currencySymbol)
    }`
  );
  lines.push(`Total Amount: ${formatPrice(params.total, params.currencySymbol)}`);

  if (params.customerName?.trim()) {
    lines.push('');
    lines.push(`Customer: ${params.customerName.trim()}`);
  }
  if (params.customerPhone?.trim()) {
    lines.push(`Phone: ${params.customerPhone.trim()}`);
  }
  if (params.customerAddress?.trim()) {
    lines.push(`Delivery Address: ${params.customerAddress.trim()}`);
  }
  if (params.notes?.trim()) {
    lines.push(`Notes: ${params.notes.trim()}`);
  }

  const text = encodeURIComponent(lines.join('\n'));
  return `https://wa.me/${phone}?text=${text}`;
}
