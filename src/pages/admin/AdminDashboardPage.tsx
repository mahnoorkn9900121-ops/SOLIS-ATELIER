import React from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowRight, FolderTree, Package, ShoppingCart, Banknote } from 'lucide-react';
import { useStore } from '../../context/StoreContext.tsx';
import { formatPrice, getEffectivePrice } from '../../lib/utils/format.ts';

export const AdminDashboardPage: React.FC = () => {
  const { products, categories, orders, settings } = useStore();

  const validOrders = orders.filter((o) => o.status !== 'Cancelled');
  const realRevenue = validOrders.reduce((sum, o) => sum + o.total, 0);
  const lowStockProducts = products.filter((p) => p.stock <= 6);

  const categoryBreakdown = categories.map((cat) => {
    const catProducts = products.filter((p) => p.categoryId === cat.id);
    const inventoryValue = catProducts.reduce(
      (sum, p) => sum + getEffectivePrice(p.price, p.salePrice) * p.stock,
      0
    );
    return {
      ...cat,
      count: catProducts.length,
      inventoryValue,
    };
  });

  const kpis = [
    {
      label: 'Total Products',
      value: String(products.length),
      sub: `${products.filter((p) => p.stock > 0).length} in stock`,
      icon: Package,
    },
    {
      label: 'Categories',
      value: String(categories.length),
      sub: 'Active departments',
      icon: FolderTree,
    },
    {
      label: 'Recorded Orders',
      value: String(orders.length),
      sub: orders.length === 0 ? 'Awaiting first WhatsApp order' : `${validOrders.length} active`,
      icon: ShoppingCart,
    },
    {
      label: 'Recorded Revenue',
      value: formatPrice(realRevenue, settings.currencySymbol),
      sub: orders.length === 0 ? 'Calculated from real orders' : 'Excludes cancelled orders',
      icon: Banknote,
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-black/10 dark:border-white/10 pb-6">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold">Store Overview</h1>
          <p className="text-sm text-[#6B6A66] dark:text-neutral-400 mt-1">
            Live catalog inventory, stock thresholds, and recorded WhatsApp orders.
          </p>
        </div>
        <Link
          to="/admin/products"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#141413] dark:bg-[#F8F7F4] text-[#F8F7F4] dark:text-[#141413] text-xs font-medium whitespace-nowrap shrink-0"
        >
          Manage Products
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="p-5 rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-neutral-900"
            >
              <div className="flex items-center justify-between text-xs text-[#6B6A66] dark:text-neutral-400 mb-3">
                <span>{kpi.label}</span>
                <Icon className="w-4 h-4 text-[#9A6B38]" />
              </div>
              <p className="font-mono-tabular text-2xl font-semibold mb-1">{kpi.value}</p>
              <p className="text-xs text-[#6B6A66] dark:text-neutral-400">{kpi.sub}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Low Stock Alert */}
        <div className="lg:col-span-5 p-6 rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-neutral-900 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-semibold">Low Stock Products</h2>
            <AlertTriangle className="w-4 h-4 text-[#9A6B38]" />
          </div>
          {lowStockProducts.length === 0 ? (
            <p className="text-sm text-[#6B6A66] dark:text-neutral-400">
              All products are sufficiently stocked above 6 units.
            </p>
          ) : (
            <div className="divide-y divide-black/5 dark:divide-white/5">
              {lowStockProducts.map((p) => (
                <div key={p.id} className="py-3 flex items-center justify-between gap-4 text-sm">
                  <div className="min-w-0">
                    <p className="font-medium truncate">{p.name}</p>
                    <p className="text-xs text-[#6B6A66] dark:text-neutral-400">{p.categoryName}</p>
                  </div>
                  <span className="font-mono-tabular text-xs font-semibold text-amber-700 dark:text-amber-400 shrink-0">
                    {p.stock} left
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Category Inventory Overview */}
        <div className="lg:col-span-7 p-6 rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-neutral-900 space-y-4">
          <h2 className="font-display text-2xl font-semibold">Catalog Valuation by Category</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-black/10 dark:border-white/10 text-xs text-[#6B6A66] dark:text-neutral-400">
                  <th className="py-2.5 font-medium">Category</th>
                  <th className="py-2.5 font-medium text-right">SKUs</th>
                  <th className="py-2.5 font-medium text-right">Stock Valuation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/5 dark:divide-white/5">
                {categoryBreakdown.map((cat) => (
                  <tr key={cat.id}>
                    <td className="py-3 font-medium">{cat.name}</td>
                    <td className="py-3 text-right font-mono-tabular">{cat.count}</td>
                    <td className="py-3 text-right font-mono-tabular">
                      {formatPrice(cat.inventoryValue, settings.currencySymbol)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="p-6 rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-neutral-900 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-semibold">Recent WhatsApp Orders</h2>
          <Link to="/admin/orders" className="text-xs underline">
            View All Orders
          </Link>
        </div>
        {orders.length === 0 ? (
          <p className="text-sm text-[#6B6A66] dark:text-neutral-400 py-4">
            No customer orders have been placed yet. When shoppers check out via WhatsApp, real order records appear here automatically.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-black/10 dark:border-white/10 text-xs text-[#6B6A66] dark:text-neutral-400">
                  <th className="py-2.5 font-medium">Order</th>
                  <th className="py-2.5 font-medium">Customer</th>
                  <th className="py-2.5 font-medium">Status</th>
                  <th className="py-2.5 font-medium text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/5 dark:divide-white/5">
                {orders.slice(0, 5).map((order) => (
                  <tr key={order.id}>
                    <td className="py-3 font-mono-tabular">{order.orderNumber}</td>
                    <td className="py-3">{order.customerName}</td>
                    <td className="py-3 text-xs">{order.status}</td>
                    <td className="py-3 text-right font-mono-tabular">
                      {formatPrice(order.total, settings.currencySymbol)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
