import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Facebook,
  Instagram,
  Youtube,
  MessageCircle,
  Share2,
  Bookmark,
  Video,
  ArrowRight,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext.tsx';
import { sanitizeExternalUrl } from '../../lib/utils/format.ts';

export const Footer: React.FC = () => {
  const { siteContent, settings, categories, showToast } = useStore();
  const [newsletterEmail, setNewsletterEmail] = useState('');

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newsletterEmail.trim())) {
      showToast('Please enter a valid email address.', 'error');
      return;
    }
    showToast('Subscribed to studio dispatches and limited releases.');
    setNewsletterEmail('');
  };

  const socialItems = [
    { key: 'instagram', label: 'Instagram', url: siteContent.socialLinks.instagram, Icon: Instagram },
    { key: 'facebook', label: 'Facebook', url: siteContent.socialLinks.facebook, Icon: Facebook },
    { key: 'tiktok', label: 'TikTok', url: siteContent.socialLinks.tiktok, Icon: Video },
    { key: 'youtube', label: 'YouTube', url: siteContent.socialLinks.youtube, Icon: Youtube },
    { key: 'whatsapp', label: 'WhatsApp', url: siteContent.socialLinks.whatsapp, Icon: MessageCircle },
    { key: 'pinterest', label: 'Pinterest', url: siteContent.socialLinks.pinterest, Icon: Bookmark },
  ].filter((item) => Boolean(sanitizeExternalUrl(item.url)));

  return (
    <footer className="border-t border-black/10 dark:border-white/10 bg-[#ECEAE4]/65 dark:bg-neutral-950 text-[#141413] dark:text-[#F8F7F4]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-14">
          {/* Brand & Newsletter */}
          <div className="md:col-span-5 space-y-6">
            <div>
              <Link
                to="/"
                className="font-display text-2xl sm:text-3xl font-semibold tracking-[0.04em] hover:opacity-85 transition-opacity"
              >
                {settings.storeName}
              </Link>
              <p className="mt-3 text-sm text-[#4A4945] dark:text-neutral-400 max-w-sm leading-relaxed">
                {siteContent.footerSummary}
              </p>
            </div>

            <form onSubmit={handleSubscribe} className="max-w-sm">
              <label
                htmlFor="footer-newsletter"
                className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6B6A66] dark:text-neutral-400 mb-2.5"
              >
                Studio Dispatches &amp; Small-Batch Releases
              </label>
              <div className="flex gap-2">
                <input
                  id="footer-newsletter"
                  type="email"
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="you@domain.com"
                  className="flex-1 min-w-0 px-3.5 py-2.5 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-neutral-900 text-sm focus:outline-none focus:border-[#9A6B38] transition-colors"
                />
                <button
                  type="submit"
                  aria-label="Subscribe"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#141413] dark:bg-[#F8F7F4] text-[#F8F7F4] dark:text-[#141413] text-xs font-medium tracking-wide hover:bg-[#9A6B38] dark:hover:bg-[#C69760] transition-colors whitespace-nowrap shrink-0"
                >
                  Join
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </form>
          </div>

          {/* Storefront Navigation */}
          <div className="md:col-span-2 space-y-3.5">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6B6A66] dark:text-neutral-400">
              Boutique
            </h3>
            <ul className="space-y-2.5 text-sm text-[#3F3E3B] dark:text-neutral-300">
              <li>
                <Link to="/shop" className="hover:text-[#9A6B38] transition-colors">
                  All Products
                </Link>
              </li>
              <li>
                <Link to="/shop?filter=new" className="hover:text-[#9A6B38] transition-colors">
                  New Arrivals
                </Link>
              </li>
              <li>
                <Link to="/shop?filter=bestseller" className="hover:text-[#9A6B38] transition-colors">
                  Best Sellers
                </Link>
              </li>
              <li>
                <Link to="/categories" className="hover:text-[#9A6B38] transition-colors">
                  Categories
                </Link>
              </li>
              <li>
                <Link to="/wishlist" className="hover:text-[#9A6B38] transition-colors">
                  Wishlist
                </Link>
              </li>
            </ul>
          </div>

          {/* Categories */}
          <div className="md:col-span-2 space-y-3.5">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6B6A66] dark:text-neutral-400">
              Collections
            </h3>
            <ul className="space-y-2.5 text-sm text-[#3F3E3B] dark:text-neutral-300">
              {categories.slice(0, 5).map((cat) => (
                <li key={cat.id}>
                  <Link
                    to={`/shop?category=${encodeURIComponent(cat.slug)}`}
                    className="hover:text-[#9A6B38] transition-colors"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Studio & Policies */}
          <div className="md:col-span-3 space-y-3.5">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6B6A66] dark:text-neutral-400">
              Client Care
            </h3>
            <ul className="space-y-2.5 text-sm text-[#4A4945] dark:text-neutral-300">
              <li>
                <Link
                  to="/about"
                  className="text-[#141413] dark:text-[#F8F7F4] hover:text-[#9A6B38] transition-colors"
                >
                  About Us
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  className="text-[#141413] dark:text-[#F8F7F4] hover:text-[#9A6B38] transition-colors"
                >
                  Contact &amp; Showroom
                </Link>
              </li>
              <li className="text-xs leading-relaxed pt-1 text-[#6B6A66] dark:text-neutral-400">
                {siteContent.contactAddress}
              </li>
              <li className="text-xs font-mono-tabular text-[#6B6A66] dark:text-neutral-400">
                {settings.contactEmail}
              </li>
            </ul>

            {socialItems.length > 0 && (
              <div className="pt-3 flex flex-wrap items-center gap-2">
                {socialItems.map(({ key, label, url, Icon }) => {
                  const safeUrl = sanitizeExternalUrl(url);
                  if (!safeUrl) return null;
                  return (
                    <a
                      key={key}
                      href={safeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={label}
                      title={label}
                      className="w-9 h-9 rounded-full border border-black/15 dark:border-white/15 flex items-center justify-center hover:bg-[#141413] hover:text-[#F8F7F4] hover:border-[#141413] dark:hover:bg-[#F8F7F4] dark:hover:text-[#141413] transition-colors"
                    >
                      <Icon className="w-4 h-4" strokeWidth={1.65} />
                    </a>
                  );
                })}
                {socialItems.length === 0 && <Share2 className="w-4 h-4 opacity-40" />}
              </div>
            )}
          </div>
        </div>

        <div className="mt-14 pt-6 border-t border-black/10 dark:border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#6B6A66] dark:text-neutral-400">
          <p>
            © {new Date().getFullYear()} {settings.storeName}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-6">
            <Link to="/contact" className="hover:text-[#141413] dark:hover:text-white transition-colors">
              Shipping &amp; Returns
            </Link>
            <Link to="/admin" className="hover:text-[#141413] dark:hover:text-white transition-colors">
              Admin Portal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
