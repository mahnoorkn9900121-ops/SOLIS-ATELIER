import React, { useEffect, useState } from 'react';
import { useStore } from '../../context/StoreContext.tsx';
import type { StoreSettings } from '../../types/store.ts';

export const AdminSettingsPage: React.FC = () => {
  const { settings, updateSettings } = useStore();
  const [form, setForm] = useState<StoreSettings>(settings);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      ...form,
      freeShippingThreshold: Math.max(0, Number(form.freeShippingThreshold) || 0),
      standardShippingFee: Math.max(0, Number(form.standardShippingFee) || 0),
    });
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-black/10 dark:border-white/10 pb-6">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold">Store Settings</h1>
        <p className="text-sm text-[#6B6A66] dark:text-neutral-400 mt-1">
          Configure store identity, currency, WhatsApp ordering number, shipping thresholds, policies, and theme.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="p-6 rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-neutral-900 space-y-4">
          <h2 className="font-display text-2xl font-semibold">General &amp; WhatsApp Ordering</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1">Store Name</label>
              <input
                type="text"
                required
                value={form.storeName}
                onChange={(e) => setForm({ ...form, storeName: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-black/15 dark:border-white/15 bg-transparent text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Currency Symbol</label>
              <input
                type="text"
                required
                value={form.currencySymbol}
                onChange={(e) => setForm({ ...form, currencySymbol: e.target.value })}
                placeholder="Rs."
                className="w-full px-3 py-2 rounded-lg border border-black/15 dark:border-white/15 bg-transparent text-sm font-mono-tabular"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">
                WhatsApp Order Number (with country code, digits only)
              </label>
              <input
                type="text"
                required
                value={form.whatsappNumber}
                onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
                placeholder="923005550192"
                className="w-full px-3 py-2 rounded-lg border border-black/15 dark:border-white/15 bg-transparent text-sm font-mono-tabular"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Contact Email</label>
              <input
                type="email"
                required
                value={form.contactEmail}
                onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-black/15 dark:border-white/15 bg-transparent text-sm"
              />
            </div>
          </div>
        </div>

        <div className="p-6 rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-neutral-900 space-y-4">
          <h2 className="font-display text-2xl font-semibold">Shipping &amp; Policies</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1">Free Shipping Threshold</label>
              <input
                type="number"
                min={0}
                value={form.freeShippingThreshold}
                onChange={(e) =>
                  setForm({ ...form, freeShippingThreshold: Number(e.target.value) })
                }
                className="w-full px-3 py-2 rounded-lg border border-black/15 dark:border-white/15 bg-transparent text-sm font-mono-tabular"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Standard Shipping Fee</label>
              <input
                type="number"
                min={0}
                value={form.standardShippingFee}
                onChange={(e) =>
                  setForm({ ...form, standardShippingFee: Number(e.target.value) })
                }
                className="w-full px-3 py-2 rounded-lg border border-black/15 dark:border-white/15 bg-transparent text-sm font-mono-tabular"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">Shipping Information</label>
            <textarea
              rows={2}
              value={form.shippingInfo}
              onChange={(e) => setForm({ ...form, shippingInfo: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-black/15 dark:border-white/15 bg-transparent text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">Return Policy</label>
            <textarea
              rows={2}
              value={form.returnPolicy}
              onChange={(e) => setForm({ ...form, returnPolicy: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-black/15 dark:border-white/15 bg-transparent text-sm"
            />
          </div>
        </div>

        <div className="p-6 rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-neutral-900 space-y-3">
          <h2 className="font-display text-2xl font-semibold">Theme Preference</h2>
          <div className="flex gap-3">
            {(['light', 'dark'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setForm({ ...form, theme: mode })}
                className={`px-4 py-2 rounded-lg border text-xs font-medium capitalize transition-colors ${
                  form.theme === mode
                    ? 'bg-[#141413] dark:bg-[#F8F7F4] text-[#F8F7F4] dark:text-[#141413] border-transparent'
                    : 'border-black/15 dark:border-white/15'
                }`}
              >
                {mode} Theme
              </button>
            ))}
          </div>
        </div>

        <button
          type="submit"
          className="px-6 py-3 rounded-lg bg-[#141413] dark:bg-[#F8F7F4] text-[#F8F7F4] dark:text-[#141413] text-xs font-medium"
        >
          Save Store Settings
        </button>
      </form>
    </div>
  );
};
