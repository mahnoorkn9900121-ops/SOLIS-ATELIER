import React, { useEffect, useState } from 'react';
import { useStore } from '../../context/StoreContext.tsx';
import type { HomepageSettings } from '../../types/store.ts';

export const AdminHomepagePage: React.FC = () => {
  const { homepage, updateHomepage, products, updateProduct } = useStore();
  const [form, setForm] = useState<HomepageSettings>(homepage);

  useEffect(() => {
    setForm(homepage);
  }, [homepage]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateHomepage(form);
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-black/10 dark:border-white/10 pb-6">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold">Homepage Management</h1>
        <p className="text-sm text-[#6B6A66] dark:text-neutral-400 mt-1">
          Edit hero headlines, imagery, promo banner, section visibility, and curated product flags.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Hero Controls */}
        <div className="p-6 rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-neutral-900 space-y-4">
          <h2 className="font-display text-2xl font-semibold">Hero Section</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1">Hero Eyebrow</label>
              <input
                type="text"
                value={form.heroEyebrow}
                onChange={(e) => setForm({ ...form, heroEyebrow: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-black/15 dark:border-white/15 bg-transparent text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Hero CTA Button Label</label>
              <input
                type="text"
                value={form.heroCtaLabel}
                onChange={(e) => setForm({ ...form, heroCtaLabel: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-black/15 dark:border-white/15 bg-transparent text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">Hero Heading</label>
            <input
              type="text"
              value={form.heroHeading}
              onChange={(e) => setForm({ ...form, heroHeading: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-black/15 dark:border-white/15 bg-transparent text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">Hero Description</label>
            <textarea
              rows={2}
              value={form.heroDescription}
              onChange={(e) => setForm({ ...form, heroDescription: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-black/15 dark:border-white/15 bg-transparent text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">Hero Image URL</label>
            <input
              type="text"
              value={form.heroImage}
              onChange={(e) => setForm({ ...form, heroImage: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-black/15 dark:border-white/15 bg-transparent text-sm"
            />
          </div>
        </div>

        {/* Promo Banner */}
        <div className="p-6 rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-neutral-900 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-semibold">Announcement Banner</h2>
            <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={form.promoBannerEnabled}
                onChange={(e) => setForm({ ...form, promoBannerEnabled: e.target.checked })}
              />
              Visible on Storefront
            </label>
          </div>
          <input
            type="text"
            value={form.promoBannerText}
            onChange={(e) => setForm({ ...form, promoBannerText: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-black/15 dark:border-white/15 bg-transparent text-sm"
          />
        </div>

        {/* Section Visibility & Headings */}
        <div className="p-6 rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-neutral-900 space-y-4">
          <h2 className="font-display text-2xl font-semibold">Homepage Sections</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-1">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.showFeaturedSlider}
                onChange={(e) => setForm({ ...form, showFeaturedSlider: e.target.checked })}
              />
              Show Featured Stacked Slider (GSAP Flip)
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.showLoopGallery}
                onChange={(e) => setForm({ ...form, showLoopGallery: e.target.checked })}
              />
              Show Continuous Archive (GSAP Loop)
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.showFlipGallery}
                onChange={(e) => setForm({ ...form, showFlipGallery: e.target.checked })}
              />
              Show Visual Lookbook (GSAP Modal)
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.showStorySection}
                onChange={(e) => setForm({ ...form, showStorySection: e.target.checked })}
              />
              Show Studio Craftsmanship Story
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div>
              <label className="block text-xs font-medium mb-1">Featured Slider Title</label>
              <input
                type="text"
                value={form.featuredSectionTitle}
                onChange={(e) => setForm({ ...form, featuredSectionTitle: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-black/15 dark:border-white/15 bg-transparent text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Continuous Gallery Title</label>
              <input
                type="text"
                value={form.loopGalleryTitle}
                onChange={(e) => setForm({ ...form, loopGalleryTitle: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-black/15 dark:border-white/15 bg-transparent text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">Story Heading</label>
            <input
              type="text"
              value={form.storyHeading}
              onChange={(e) => setForm({ ...form, storyHeading: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-black/15 dark:border-white/15 bg-transparent text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Story Narrative</label>
            <textarea
              rows={3}
              value={form.storyBody}
              onChange={(e) => setForm({ ...form, storyBody: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-black/15 dark:border-white/15 bg-transparent text-sm"
            />
          </div>
        </div>

        <button
          type="submit"
          className="px-6 py-3 rounded-lg bg-[#141413] dark:bg-[#F8F7F4] text-[#F8F7F4] dark:text-[#141413] text-xs font-medium"
        >
          Save Homepage Configuration
        </button>
      </form>

      {/* Quick Product Flag Curation */}
      <div className="p-6 rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-neutral-900 space-y-4">
        <h2 className="font-display text-2xl font-semibold">Featured, New &amp; Best Sellers Curation</h2>
        <div className="divide-y divide-black/5 dark:divide-white/5 text-sm">
          {products.map((p) => (
            <div key={p.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <span className="font-medium">{p.name}</span>
              <div className="flex items-center gap-5 text-xs">
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={p.featured}
                    onChange={(e) => updateProduct({ ...p, featured: e.target.checked })}
                  />
                  Featured
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={p.newArrival}
                    onChange={(e) => updateProduct({ ...p, newArrival: e.target.checked })}
                  />
                  New Arrival
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={p.bestSeller}
                    onChange={(e) => updateProduct({ ...p, bestSeller: e.target.checked })}
                  />
                  Best Seller
                </label>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
