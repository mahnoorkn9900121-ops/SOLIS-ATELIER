import React from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext.tsx';
import { PageMeta } from '../components/ui/PageMeta.tsx';

export const NotFoundPage: React.FC = () => {
  const { settings } = useStore();
  return (
    <div className="max-w-2xl mx-auto px-4 py-24 text-center">
      <PageMeta title={`Page Not Found — ${settings.storeName}`} description="404 Not Found" noIndex />
      <p className="text-xs font-mono-tabular text-[#6B6A66] mb-3">404</p>
      <h1 className="font-display text-4xl sm:text-5xl font-semibold mb-4">Page not found</h1>
      <p className="text-sm text-[#6B6A66] dark:text-neutral-400 mb-8">
        The requested collection or object could not be located.
      </p>
      <div className="flex items-center justify-center gap-3">
        <Link
          to="/"
          className="px-6 py-3 rounded-lg bg-[#141413] dark:bg-[#F8F7F4] text-[#F8F7F4] dark:text-[#141413] text-sm font-medium"
        >
          Return Home
        </Link>
        <Link
          to="/shop"
          className="px-6 py-3 rounded-lg border border-black/15 dark:border-white/15 text-sm font-medium"
        >
          Browse Shop
        </Link>
      </div>
    </div>
  );
};
