import React, { useState } from 'react';
import { Mail, MapPin, Phone, Clock, MessageCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext.tsx';
import { sanitizeWhatsappNumber } from '../lib/utils/format.ts';
import { PageMeta } from '../components/ui/PageMeta.tsx';

export const ContactPage: React.FC = () => {
  const { siteContent, settings, showToast } = useStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSubmitted(true);
    showToast('Your inquiry has been received by our studio concierge.');
    setName('');
    setEmail('');
    setMessage('');
  };

  const waDigits = sanitizeWhatsappNumber(settings.whatsappNumber);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16">
      <PageMeta
        title={`Contact & Client Care — ${settings.storeName}`}
        description="Get in touch with our studio team, view shipping and return terms, or connect directly on WhatsApp."
      />

      <div className="border-b border-black/10 dark:border-white/10 pb-8 mb-12">
        <p className="text-xs text-[#6B6A66] dark:text-neutral-400 mb-2">Home / Contact Us</p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold">Client Care &amp; Showroom</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
        <div className="lg:col-span-5 space-y-8">
          <div className="space-y-4 text-sm">
            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-[#9A6B38] shrink-0 mt-1" />
              <div>
                <p className="font-semibold">Studio Address</p>
                <p className="text-[#4A4945] dark:text-neutral-300">{siteContent.contactAddress}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="w-4 h-4 text-[#9A6B38] shrink-0 mt-1" />
              <div>
                <p className="font-semibold">Email</p>
                <p className="text-[#4A4945] dark:text-neutral-300">{settings.contactEmail}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="w-4 h-4 text-[#9A6B38] shrink-0 mt-1" />
              <div>
                <p className="font-semibold">Telephone</p>
                <p className="text-[#4A4945] dark:text-neutral-300">{siteContent.contactPhone}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="w-4 h-4 text-[#9A6B38] shrink-0 mt-1" />
              <div>
                <p className="font-semibold">Hours</p>
                <p className="text-[#4A4945] dark:text-neutral-300">{siteContent.contactHours}</p>
              </div>
            </div>
          </div>

          {waDigits && (
            <a
              href={`https://wa.me/${waDigits}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#141413] dark:bg-[#F8F7F4] text-[#F8F7F4] dark:text-[#141413] text-sm font-medium hover:bg-[#9A6B38] transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Message on WhatsApp
            </a>
          )}

          <div className="pt-6 border-t border-black/10 dark:border-white/10 space-y-4 text-xs text-[#4A4945] dark:text-neutral-400">
            <div>
              <h2 className="font-semibold text-sm text-[#141413] dark:text-[#F8F7F4] mb-1">
                Shipping Policy
              </h2>
              <p className="leading-relaxed">{settings.shippingInfo}</p>
            </div>
            <div>
              <h2 className="font-semibold text-sm text-[#141413] dark:text-[#F8F7F4] mb-1">
                Returns &amp; Exchanges
              </h2>
              <p className="leading-relaxed">{settings.returnPolicy}</p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <form
            onSubmit={handleSubmit}
            className="p-6 sm:p-8 rounded-2xl border border-black/10 dark:border-white/10 bg-white dark:bg-neutral-900 space-y-5"
          >
            <h2 className="font-display text-2xl font-semibold">Send an Inquiry</h2>
            {submitted && (
              <p className="p-3.5 rounded-lg bg-[#ECEAE4] dark:bg-neutral-800 text-xs">
                Thank you. Our concierge team responds to studio inquiries within one business day.
              </p>
            )}
            <div>
              <label className="block text-xs font-medium mb-1.5">Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                className="w-full px-3.5 py-2.5 rounded-lg border border-black/15 dark:border-white/15 bg-transparent text-sm focus:outline-none focus:border-[#9A6B38]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1.5">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@domain.com"
                className="w-full px-3.5 py-2.5 rounded-lg border border-black/15 dark:border-white/15 bg-transparent text-sm focus:outline-none focus:border-[#9A6B38]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1.5">Message</label>
              <textarea
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Product questions, corporate gifting, or appointment requests..."
                className="w-full px-3.5 py-2.5 rounded-lg border border-black/15 dark:border-white/15 bg-transparent text-sm focus:outline-none focus:border-[#9A6B38]"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-3 rounded-lg bg-[#141413] dark:bg-[#F8F7F4] text-[#F8F7F4] dark:text-[#141413] text-sm font-medium hover:bg-[#9A6B38] transition-colors"
            >
              Send Message
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
