import React, { useEffect, useState } from 'react';
import { useStore } from '../../context/StoreContext.tsx';
import type { SiteContent } from '../../types/store.ts';

export const AdminContentPage: React.FC = () => {
  const { siteContent, updateSiteContent } = useStore();
  const [form, setForm] = useState<SiteContent>(siteContent);
  const [aboutText, setAboutText] = useState(siteContent.aboutParagraphs.join('\n\n'));

  useEffect(() => {
    setForm(siteContent);
    setAboutText(siteContent.aboutParagraphs.join('\n\n'));
  }, [siteContent]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateSiteContent({
      ...form,
      aboutParagraphs: aboutText
        .split(/\n{2,}/)
        .map((p) => p.trim())
        .filter(Boolean),
    });
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-black/10 dark:border-white/10 pb-6">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold">Website Content</h1>
        <p className="text-sm text-[#6B6A66] dark:text-neutral-400 mt-1">
          Manage brand wordmark, About Us narrative, contact details, footer summary, and social profiles.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="p-6 rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-neutral-900 space-y-4">
          <h2 className="font-display text-2xl font-semibold">Brand &amp; About Us</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1">Logo Wordmark Text</label>
              <input
                type="text"
                value={form.logoText}
                onChange={(e) => setForm({ ...form, logoText: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-black/15 dark:border-white/15 bg-transparent text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Tagline</label>
              <input
                type="text"
                value={form.tagline}
                onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-black/15 dark:border-white/15 bg-transparent text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">About Us Heading</label>
            <input
              type="text"
              value={form.aboutHeading}
              onChange={(e) => setForm({ ...form, aboutHeading: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-black/15 dark:border-white/15 bg-transparent text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">
              About Us Paragraphs (separate paragraphs with a blank line)
            </label>
            <textarea
              rows={5}
              value={aboutText}
              onChange={(e) => setAboutText(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-black/15 dark:border-white/15 bg-transparent text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">Craftsmanship Quote</label>
            <input
              type="text"
              value={form.craftsmanshipQuote}
              onChange={(e) => setForm({ ...form, craftsmanshipQuote: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-black/15 dark:border-white/15 bg-transparent text-sm"
            />
          </div>
        </div>

        <div className="p-6 rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-neutral-900 space-y-4">
          <h2 className="font-display text-2xl font-semibold">Contact &amp; Footer</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1">Phone</label>
              <input
                type="text"
                value={form.contactPhone}
                onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-black/15 dark:border-white/15 bg-transparent text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Showroom Hours</label>
              <input
                type="text"
                value={form.contactHours}
                onChange={(e) => setForm({ ...form, contactHours: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-black/15 dark:border-white/15 bg-transparent text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Address</label>
            <input
              type="text"
              value={form.contactAddress}
              onChange={(e) => setForm({ ...form, contactAddress: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-black/15 dark:border-white/15 bg-transparent text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Footer Summary</label>
            <textarea
              rows={2}
              value={form.footerSummary}
              onChange={(e) => setForm({ ...form, footerSummary: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-black/15 dark:border-white/15 bg-transparent text-sm"
            />
          </div>
        </div>

        <div className="p-6 rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-neutral-900 space-y-4">
          <h2 className="font-display text-2xl font-semibold">Social Media URLs</h2>
          <p className="text-xs text-[#6B6A66] dark:text-neutral-400">
            Leave a field empty to hide that social icon from the public footer.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {(
              ['instagram', 'facebook', 'tiktok', 'youtube', 'whatsapp', 'pinterest'] as const
            ).map((platform) => (
              <div key={platform}>
                <label className="block text-xs font-medium capitalize mb-1">{platform}</label>
                <input
                  type="url"
                  value={form.socialLinks[platform]}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      socialLinks: { ...form.socialLinks, [platform]: e.target.value },
                    })
                  }
                  placeholder={`https://${platform}.com/...`}
                  className="w-full px-3 py-2 rounded-lg border border-black/15 dark:border-white/15 bg-transparent text-sm"
                />
              </div>
            ))}
          </div>
        </div>

        <button
          type="submit"
          className="px-6 py-3 rounded-lg bg-[#141413] dark:bg-[#F8F7F4] text-[#F8F7F4] dark:text-[#141413] text-xs font-medium"
        >
          Save Website Content
        </button>
      </form>
    </div>
  );
};
