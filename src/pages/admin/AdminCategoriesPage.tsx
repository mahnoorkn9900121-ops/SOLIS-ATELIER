import React, { useState } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext.tsx';
import { slugify } from '../../lib/utils/format.ts';
import type { Category } from '../../types/store.ts';
import { SafeImage } from '../../components/ui/SafeImage.tsx';

export const AdminCategoriesPage: React.FC = () => {
  const { categories, products, addCategory, updateCategory, deleteCategory } = useStore();
  const [editing, setEditing] = useState<Category | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);

  const openCreate = () => {
    setEditing({
      id: '',
      slug: '',
      name: '',
      description: '',
      image: '/src/assets/images/prod_oud_nocturne_1795698199969.jpg',
    });
    setIsNew(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const finalCat: Category = {
      ...editing,
      id: isNew ? `cat-${Date.now()}` : editing.id,
      slug: editing.slug.trim() || slugify(editing.name) || `category-${Date.now()}`,
    };
    if (isNew) {
      addCategory(finalCat);
    } else {
      updateCategory(finalCat);
    }
    setEditing(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-black/10 dark:border-white/10 pb-6">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold">Categories</h1>
          <p className="text-sm text-[#6B6A66] dark:text-neutral-400 mt-1">
            Organize storefront collections and department imagery.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#141413] dark:bg-[#F8F7F4] text-[#F8F7F4] dark:text-[#141413] text-xs font-medium whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          Add Category
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {categories.map((cat) => {
          const count = products.filter((p) => p.categoryId === cat.id).length;
          return (
            <div
              key={cat.id}
              className="rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-neutral-900 overflow-hidden flex flex-col sm:flex-row"
            >
              <SafeImage
                src={cat.image}
                alt={cat.name}
                className="sm:w-40 aspect-[4/3] sm:aspect-auto object-cover shrink-0"
              />
              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <p className="text-xs font-mono-tabular text-[#6B6A66] dark:text-neutral-400 mb-1">
                    {count} {count === 1 ? 'Product' : 'Products'}
                  </p>
                  <h2 className="font-display text-2xl font-semibold mb-1">{cat.name}</h2>
                  <p className="text-xs text-[#4A4945] dark:text-neutral-300 leading-relaxed">
                    {cat.description}
                  </p>
                </div>
                <div className="flex items-center gap-2 pt-2 border-t border-black/5 dark:border-white/5">
                  <button
                    type="button"
                    onClick={() => {
                      setEditing({ ...cat });
                      setIsNew(false);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-black/15 dark:border-white/15 text-xs font-medium"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(cat)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-red-600 hover:bg-red-500/10 text-xs font-medium"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl border border-black/10 dark:border-white/10 bg-[#F8F7F4] dark:bg-neutral-950 p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-display text-2xl font-semibold">
                {isNew ? 'New Category' : 'Edit Category'}
              </h2>
              <button type="button" onClick={() => setEditing(null)} className="p-2">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-medium mb-1">Category Name</label>
                <input
                  type="text"
                  required
                  value={editing.name}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-neutral-900 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Description</label>
                <textarea
                  rows={3}
                  required
                  value={editing.description}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-neutral-900 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Image URL</label>
                <input
                  type="text"
                  required
                  value={editing.image}
                  onChange={(e) => setEditing({ ...editing, image: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-neutral-900 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="px-4 py-2 rounded-lg border border-black/15 dark:border-white/15 text-xs font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-[#141413] dark:bg-[#F8F7F4] text-[#F8F7F4] dark:text-[#141413] text-xs font-medium"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-2xl border border-black/10 dark:border-white/10 bg-white dark:bg-neutral-950 p-6 space-y-4">
            <h3 className="font-display text-2xl font-semibold">Delete Category?</h3>
            <p className="text-sm text-[#4A4945] dark:text-neutral-300">
              Delete <strong>{deleteTarget.name}</strong>? Existing products will retain their data.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-lg border border-black/15 dark:border-white/15 text-xs font-medium"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteCategory(deleteTarget.id);
                  setDeleteTarget(null);
                }}
                className="px-4 py-2 rounded-lg bg-red-600 text-white text-xs font-medium"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
