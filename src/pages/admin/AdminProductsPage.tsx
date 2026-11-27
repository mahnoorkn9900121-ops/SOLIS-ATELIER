import React, { useMemo, useState } from 'react';
import { Pencil, Plus, Search, Trash2, Upload, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext.tsx';
import { formatPrice, getEffectivePrice, slugify } from '../../lib/utils/format.ts';
import type { Product, ProductSpecification } from '../../types/store.ts';
import { SafeImage } from '../../components/ui/SafeImage.tsx';

const emptyProductForm = (defaultCatId: string, defaultCatName: string): Product => ({
  id: '',
  slug: '',
  name: '',
  subtitle: '',
  description: '',
  categoryId: defaultCatId,
  categoryName: defaultCatName,
  price: 0,
  salePrice: null,
  image: '/src/assets/images/prod_oud_nocturne_1795698199969.jpg',
  stock: 10,
  rating: 5.0,
  reviewCount: 0,
  color: 'Black',
  tags: [],
  specifications: [{ label: 'Material', value: '' }],
  featured: false,
  newArrival: true,
  bestSeller: false,
  createdAt: new Date().toISOString(),
});

export const AdminProductsPage: React.FC = () => {
  const { products, categories, settings, addProduct, updateProduct, deleteProduct } = useStore();

  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [editing, setEditing] = useState<Product | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [tagsText, setTagsText] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return products.filter((p) => {
      if (catFilter !== 'all' && p.categoryId !== catFilter) return false;
      if (q && !`${p.name} ${p.subtitle} ${p.categoryName} ${p.color}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [products, search, catFilter]);

  const openCreate = () => {
    const firstCat = categories[0];
    const draft = emptyProductForm(firstCat?.id || 'cat-perfumes', firstCat?.name || 'Fine Fragrances');
    setEditing(draft);
    setTagsText('');
    setIsNew(true);
  };

  const openEdit = (p: Product) => {
    setEditing({ ...p, specifications: p.specifications.map((s) => ({ ...s })) });
    setTagsText(p.tags.join(', '));
    setIsNew(false);
  };

  const handleImageFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editing) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxW = 900;
        const scale = Math.min(1, maxW / img.width);
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
          setEditing((prev) => (prev ? { ...prev, image: dataUrl } : prev));
        }
      };
      if (typeof reader.result === 'string') {
        img.src = reader.result;
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const cat = categories.find((c) => c.id === editing.categoryId);
    const finalProduct: Product = {
      ...editing,
      id: isNew ? `prod-${Date.now()}` : editing.id,
      slug: editing.slug.trim() || slugify(editing.name) || `product-${Date.now()}`,
      categoryName: cat ? cat.name : editing.categoryName,
      price: Number(editing.price) || 0,
      salePrice:
        editing.salePrice && Number(editing.salePrice) > 0 && Number(editing.salePrice) < Number(editing.price)
          ? Number(editing.salePrice)
          : null,
      image: editing.image,
      gallery: Array.from(
        new Set(
          [editing.image, ...(editing.gallery || [])]
            .map((u) => u.trim())
            .filter(Boolean)
        )
      ),
      stock: Math.max(0, Number(editing.stock) || 0),
      tags: tagsText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      specifications: editing.specifications.filter((s) => s.label.trim() && s.value.trim()),
      createdAt: isNew ? new Date().toISOString() : editing.createdAt,
    };

    if (isNew) {
      addProduct(finalProduct);
    } else {
      updateProduct(finalProduct);
    }
    setEditing(null);
  };

  const updateSpec = (idx: number, field: keyof ProductSpecification, val: string) => {
    if (!editing) return;
    const nextSpecs = editing.specifications.map((s, i) =>
      i === idx ? { ...s, [field]: val } : s
    );
    setEditing({ ...editing, specifications: nextSpecs });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-black/10 dark:border-white/10 pb-6">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold">Products</h1>
          <p className="text-sm text-[#6B6A66] dark:text-neutral-400 mt-1">
            Create, edit, or remove products. Changes sync immediately to the storefront and AI concierge.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#141413] dark:bg-[#F8F7F4] text-[#F8F7F4] dark:text-[#141413] text-xs font-medium whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          Add Product
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#6B6A66] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products by name, color, category..."
            className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-neutral-900 text-sm focus:outline-none focus:border-[#9A6B38]"
          />
        </div>
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="px-3.5 py-2.5 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-neutral-900 text-sm"
        >
          <option value="all">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {/* Products Table */}
      <div className="rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-neutral-900 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead>
            <tr className="border-b border-black/10 dark:border-white/10 text-xs text-[#6B6A66] dark:text-neutral-400">
              <th className="p-4 font-medium">Product</th>
              <th className="p-4 font-medium">Category</th>
              <th className="p-4 font-medium text-right">Price</th>
              <th className="p-4 font-medium text-right">Stock</th>
              <th className="p-4 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-black/5 dark:divide-white/5">
            {filtered.map((p) => (
              <tr key={p.id} className="hover:bg-black/[0.02] dark:hover:bg-white/[0.02]">
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    <SafeImage
                      src={p.image}
                      alt={p.name}
                      className="w-12 h-10 rounded-md object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="font-medium truncate">{p.name}</p>
                      <p className="text-xs text-[#6B6A66] dark:text-neutral-400 truncate">
                        {p.featured ? 'Featured · ' : ''}
                        {p.bestSeller ? 'Best Seller · ' : ''}
                        {p.color}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="p-4 text-xs">{p.categoryName}</td>
                <td className="p-4 text-right font-mono-tabular whitespace-nowrap">
                  {formatPrice(getEffectivePrice(p.price, p.salePrice), settings.currencySymbol)}
                  {p.salePrice && (
                    <span className="block text-[11px] line-through text-[#6B6A66]">
                      {formatPrice(p.price, settings.currencySymbol)}
                    </span>
                  )}
                </td>
                <td className="p-4 text-right font-mono-tabular">{p.stock}</td>
                <td className="p-4 text-right whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => openEdit(p)}
                    aria-label={`Edit ${p.name}`}
                    className="p-2 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 mr-1"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(p)}
                    aria-label={`Delete ${p.name}`}
                    className="p-2 rounded-lg text-red-600 hover:bg-red-500/10"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Create / Edit Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-black/10 dark:border-white/10 bg-[#F8F7F4] dark:bg-neutral-950 p-6 sm:p-8 shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-display text-2xl font-semibold">
                {isNew ? 'Create Product' : 'Edit Product'}
              </h2>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="p-2 rounded-lg hover:bg-black/5 dark:hover:bg-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1">Product Name</label>
                  <input
                    type="text"
                    required
                    value={editing.name}
                    onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-neutral-900 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Category</label>
                  <select
                    value={editing.categoryId}
                    onChange={(e) => setEditing({ ...editing, categoryId: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-neutral-900 text-sm"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Subtitle</label>
                <input
                  type="text"
                  required
                  value={editing.subtitle}
                  onChange={(e) => setEditing({ ...editing, subtitle: e.target.value })}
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

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Price</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={editing.price}
                    onChange={(e) => setEditing({ ...editing, price: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-neutral-900 text-sm font-mono-tabular"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Sale Price</label>
                  <input
                    type="number"
                    min={0}
                    value={editing.salePrice ?? ''}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        salePrice: e.target.value ? Number(e.target.value) : null,
                      })
                    }
                    placeholder="Optional"
                    className="w-full px-3 py-2 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-neutral-900 text-sm font-mono-tabular"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Stock</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={editing.stock}
                    onChange={(e) => setEditing({ ...editing, stock: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-neutral-900 text-sm font-mono-tabular"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Color</label>
                  <input
                    type="text"
                    value={editing.color}
                    onChange={(e) => setEditing({ ...editing, color: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-neutral-900 text-sm"
                  />
                </div>
              </div>

              {/* Image URL + File Upload */}
              <div>
                <label className="block text-xs font-medium mb-1">Primary Product Image URL or Upload</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    value={editing.image}
                    onChange={(e) => setEditing({ ...editing, image: e.target.value })}
                    className="flex-1 px-3 py-2 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-neutral-900 text-sm"
                  />
                  <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-neutral-900 text-xs font-medium cursor-pointer hover:border-[#9A6B38]">
                    <Upload className="w-3.5 h-3.5" />
                    Upload
                    <input type="file" accept="image/*" onChange={handleImageFile} className="hidden" />
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">
                  Gallery Image URLs (one per line, optional)
                </label>
                <textarea
                  rows={2}
                  value={(editing.gallery || []).filter((u) => u !== editing.image).join('\n')}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      gallery: e.target.value
                        .split('\n')
                        .map((u) => u.trim())
                        .filter(Boolean),
                    })
                  }
                  placeholder="/src/assets/images/..."
                  className="w-full px-3 py-2 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-neutral-900 text-xs font-mono-tabular"
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Tags (comma-separated)</label>
                <input
                  type="text"
                  value={tagsText}
                  onChange={(e) => setTagsText(e.target.value)}
                  placeholder="perfume, gift, black, luxury"
                  className="w-full px-3 py-2 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-neutral-900 text-sm"
                />
              </div>

              {/* Flags */}
              <div className="flex flex-wrap gap-5 pt-1 text-xs">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editing.featured}
                    onChange={(e) => setEditing({ ...editing, featured: e.target.checked })}
                  />
                  Featured
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editing.newArrival}
                    onChange={(e) => setEditing({ ...editing, newArrival: e.target.checked })}
                  />
                  New Arrival
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editing.bestSeller}
                    onChange={(e) => setEditing({ ...editing, bestSeller: e.target.checked })}
                  />
                  Best Seller
                </label>
              </div>

              {/* Specifications */}
              <div className="space-y-2 pt-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-medium">Specifications</label>
                  <button
                    type="button"
                    onClick={() =>
                      setEditing({
                        ...editing,
                        specifications: [...editing.specifications, { label: '', value: '' }],
                      })
                    }
                    className="text-xs underline"
                  >
                    + Add Row
                  </button>
                </div>
                {editing.specifications.map((spec, idx) => (
                  <div key={idx} className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Label (e.g. Volume)"
                      value={spec.label}
                      onChange={(e) => updateSpec(idx, 'label', e.target.value)}
                      className="w-1/3 px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-neutral-900 text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Value (e.g. 50 ml)"
                      value={spec.value}
                      onChange={(e) => updateSpec(idx, 'value', e.target.value)}
                      className="flex-1 px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-neutral-900 text-xs"
                    />
                  </div>
                ))}
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-black/10 dark:border-white/10">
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
                  {isNew ? 'Create Product' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-2xl border border-black/10 dark:border-white/10 bg-white dark:bg-neutral-950 p-6 space-y-4">
            <h3 className="font-display text-2xl font-semibold">Delete Product?</h3>
            <p className="text-sm text-[#4A4945] dark:text-neutral-300">
              Remove <strong>{deleteTarget.name}</strong> from your catalog? This cannot be undone.
            </p>
            <div className="flex justify-end gap-2 pt-2">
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
                  deleteProduct(deleteTarget.id);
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
