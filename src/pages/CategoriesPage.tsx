import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext.tsx';
import { SafeImage } from '../components/ui/SafeImage.tsx';
import { PageMeta } from '../components/ui/PageMeta.tsx';

export const CategoriesPage: React.FC = () => {
  const { categories, products, settings } = useStore();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
      <PageMeta
        title={`Collections & Categories — ${settings.storeName}`}
        description="Explore all product departments at SOLIS ATELIER including Fine Fragrances, Acoustic Audio, Horology & Carry, and Home Objects."
      />

      <div className="border-b border-black/10 dark:border-white/10 pb-8 mb-10">
        <p className="text-xs text-[#6B6A66] dark:text-neutral-400 mb-2">Home / Categories</p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold">Curated Departments</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {categories.map((category) => {
          const count = products.filter((p) => p.categoryId === category.id).length;
          return (
            <Link
              key={category.id}
              to={`/shop?category=${encodeURIComponent(category.slug)}`}
              className="group rounded-2xl overflow-hidden border border-black/10 dark:border-white/10 bg-white dark:bg-neutral-900 flex flex-col sm:flex-row transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="sm:w-56 aspect-[4/3] sm:aspect-auto bg-[#ECEAE4] dark:bg-neutral-800 overflow-hidden shrink-0">
                <SafeImage
                  src={category.image}
                  alt={category.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                />
              </div>
              <div className="p-6 flex flex-col justify-between flex-1">
                <div>
                  <p className="text-xs font-mono-tabular text-[#6B6A66] dark:text-neutral-400 mb-2">
                    {count} {count === 1 ? 'Object' : 'Objects'}
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl font-semibold mb-2">
                    {category.name}
                  </h2>
                  <p className="text-sm text-[#4A4945] dark:text-neutral-300 leading-relaxed">
                    {category.description}
                  </p>
                </div>
                <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#9A6B38] group-hover:underline">
                  Explore {category.name}
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
};
