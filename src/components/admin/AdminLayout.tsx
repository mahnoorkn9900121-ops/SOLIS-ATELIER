import React, { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  FolderTree,
  Home,
  FileText,
  ShoppingCart,
  Settings,
  LogOut,
  ExternalLink,
  Menu,
  X,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext.tsx';
import type { AdminAuthStatus } from '../../types/store.ts';
import { PageMeta } from '../ui/PageMeta.tsx';

export const AdminLayout: React.FC = () => {
  const { settings, showToast } = useStore();
  const navigate = useNavigate();
  const [checking, setChecking] = useState(true);
  const [adminEmail, setAdminEmail] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    let active = true;
    fetch('/api/auth/status')
      .then((res) => res.json())
      .then((data: AdminAuthStatus) => {
        if (!active) return;
        if (!data.authenticated) {
          navigate('/admin/login', { replace: true });
          return;
        }
        setAdminEmail(data.email);
        setChecking(false);
      })
      .catch(() => {
        if (active) navigate('/admin/login', { replace: true });
      });

    return () => {
      active = false;
    };
  }, [navigate]);

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: { 'X-Requested-With': 'XMLHttpRequest' },
      });
      showToast('Signed out of Admin Console.', 'info');
      navigate('/admin/login', { replace: true });
    } catch {
      showToast('Logout failed.', 'error');
    }
  };

  if (checking) {
    return (
      <div className="min-h-screen bg-[#F8F7F4] dark:bg-[#141413] flex items-center justify-center text-sm text-[#6B6A66]">
        Verifying administrator session...
      </div>
    );
  }

  const navItems = [
    { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/admin/products', label: 'Products', icon: Package, end: false },
    { to: '/admin/categories', label: 'Categories', icon: FolderTree, end: false },
    { to: '/admin/homepage', label: 'Homepage', icon: Home, end: false },
    { to: '/admin/content', label: 'Site Content', icon: FileText, end: false },
    { to: '/admin/orders', label: 'Orders', icon: ShoppingCart, end: false },
    { to: '/admin/settings', label: 'Settings', icon: Settings, end: false },
  ];

  const sidebarContent = (
    <div className="flex flex-col h-full">
      <div className="p-6 border-b border-black/10 dark:border-white/10">
        <p className="font-display text-xl font-semibold">{settings.storeName}</p>
        <p className="text-xs text-[#6B6A66] dark:text-neutral-400 truncate mt-1">
          {adminEmail || 'Administrator'}
        </p>
      </div>

      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#141413] dark:bg-[#F8F7F4] text-[#F8F7F4] dark:text-[#141413]'
                    : 'text-[#4A4945] dark:text-neutral-300 hover:bg-black/5 dark:hover:bg-white/10'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="p-4 border-t border-black/10 dark:border-white/10 space-y-2">
        <Link
          to="/"
          className="flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs font-medium border border-black/10 dark:border-white/10 hover:border-black/30 dark:hover:border-white/30 transition-colors"
        >
          <span>View Live Store</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-xs font-medium text-red-700 dark:text-red-400 hover:bg-red-500/10 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8F7F4] dark:bg-[#141413] text-[#141413] dark:text-[#F8F7F4] flex">
      <PageMeta title={`Admin Console — ${settings.storeName}`} description="Store management dashboard." noIndex />

      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-black/10 dark:border-white/10 bg-white dark:bg-neutral-950 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-black/50 backdrop-blur-xs flex"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSidebarOpen(false);
          }}
        >
          <aside className="w-64 h-full bg-white dark:bg-neutral-950 border-r border-black/10 dark:border-white/10">
            <div className="flex justify-end p-3 lg:hidden">
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                aria-label="Close admin navigation"
                className="p-2"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="lg:hidden h-14 px-4 border-b border-black/10 dark:border-white/10 bg-white dark:bg-neutral-950 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open admin navigation"
            className="p-2 -ml-2"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-display text-lg font-semibold">Admin Console</span>
          <Link to="/" className="text-xs underline">
            Store
          </Link>
        </header>

        <main className="flex-1 p-5 sm:p-8 lg:p-10 max-w-6xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
