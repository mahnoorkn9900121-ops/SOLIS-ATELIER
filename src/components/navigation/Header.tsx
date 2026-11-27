import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import {
  Heart,
  Search,
  ShoppingBag,
  User,
  X,
  ArrowRight,
  Sun,
  Moon,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext.tsx';
import { formatPrice, getEffectivePrice } from '../../lib/utils/format.ts';
import { SafeImage } from '../ui/SafeImage.tsx';

export const Header: React.FC = () => {
  const {
    siteContent,
    homepage,
    settings,
    updateSettings,
    products,
    categories,
    cartCount,
    wishlist,
    setCartOpen,
    searchOpen,
    setSearchOpen,
  } = useStore();

  const [menuOpen, setMenuOpen] = useState(false);
  const [promoDismissed, setPromoDismissed] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const location = useLocation();
  const navigate = useNavigate();

  const islandRef = useRef<HTMLDivElement | null>(null);
  const islandLinksRef = useRef<HTMLDivElement | null>(null);
  const lineTopRef = useRef<SVGLineElement | null>(null);
  const lineMidRef = useRef<SVGLineElement | null>(null);
  const lineBotRef = useRef<SVGLineElement | null>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  // Close menus on route change
  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
  }, [location.pathname, location.search, setSearchOpen]);

  // Escape key support
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [setSearchOpen]);

  // GSAP easeReverse Island Menu & Hamburger-to-Close timeline
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const island = islandRef.current;
    const linksWrap = islandLinksRef.current;
    if (!island || !linksWrap) return;

    if (prefersReduced) {
      gsap.set(island, {
        autoAlpha: menuOpen ? 1 : 0,
        y: 0,
        scale: 1,
      });
      return;
    }

    const linkItems = linksWrap.querySelectorAll('[data-island-link]');

    if (!tlRef.current) {
      const tl = gsap.timeline({ paused: true });
      tl.fromTo(
        island,
        { autoAlpha: 0, y: -12, scale: 0.96 },
        { autoAlpha: 1, y: 0, scale: 1, duration: 0.36, ease: 'power3.out' }
      )
        .fromTo(
          linkItems,
          { y: 14, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.28, stagger: 0.04, ease: 'power2.out' },
          '-=0.18'
        )
        .to(lineTopRef.current, { attr: { y1: 6, y2: 18, x1: 6, x2: 18 }, duration: 0.22 }, 0)
        .to(lineMidRef.current, { opacity: 0, duration: 0.15 }, 0)
        .to(lineBotRef.current, { attr: { y1: 18, y2: 6, x1: 6, x2: 18 }, duration: 0.22 }, 0);
      tlRef.current = tl;
    }

    if (menuOpen) {
      tlRef.current.timeScale(1).play();
    } else {
      // EaseReverse feel on closing
      tlRef.current.timeScale(1.35).reverse();
    }
  }, [menuOpen]);

  const searchMatches = searchQuery.trim()
    ? products
        .filter((p) => {
          const q = searchQuery.toLowerCase();
          return (
            p.name.toLowerCase().includes(q) ||
            p.categoryName.toLowerCase().includes(q) ||
            p.color.toLowerCase().includes(q) ||
            p.tags.some((t) => t.toLowerCase().includes(q))
          );
        })
        .slice(0, 5)
    : [];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    navigate(`/shop?q=${encodeURIComponent(searchQuery.trim())}`);
    setSearchOpen(false);
  };

  // Top-bar links adhere to clean 5-link single-row contract; full 7-link suite lives inside the GSAP Island Menu
  const primaryBarLinks = [
    { label: 'Home', path: '/' },
    { label: 'Shop', path: '/shop' },
    { label: 'Categories', path: '/categories' },
    { label: 'About Us', path: '/about' },
    { label: 'Contact Us', path: '/contact' },
  ];

  const fullIslandLinks =
    siteContent.navigationLinks.length > 0
      ? siteContent.navigationLinks
      : [
          { label: 'Home', path: '/' },
          { label: 'Shop', path: '/shop' },
          { label: 'Categories', path: '/categories' },
          { label: 'New Arrivals', path: '/shop?filter=new' },
          { label: 'Best Sellers', path: '/shop?filter=bestseller' },
          { label: 'About Us', path: '/about' },
          { label: 'Contact Us', path: '/contact' },
        ];

  return (
    <div className="sticky top-0 z-40">
      {/* Slim Dismissible Announcement Bar */}
      {homepage.promoBannerEnabled && !promoDismissed && (
        <div className="h-9 bg-[#141413] dark:bg-neutral-900 text-[#F8F7F4] border-b border-white/10 px-4 flex items-center justify-center relative">
          <p className="truncate pr-8 text-center text-[11px] font-medium uppercase tracking-[0.14em] text-[#F8F7F4]/90">
            {homepage.promoBannerText}
          </p>
          <button
            type="button"
            onClick={() => setPromoDismissed(true)}
            aria-label="Dismiss announcement"
            className="absolute right-3 p-1 text-white/60 hover:text-white transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Main 3-Zone Top Bar */}
      <header className="border-b border-black/10 dark:border-white/10 bg-[#F8F7F4]/92 dark:bg-[#141413]/92 backdrop-blur-xl transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[68px] flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <Link
            to="/"
            className="font-display text-[1.4rem] sm:text-[1.6rem] font-semibold tracking-[0.04em] text-[#141413] dark:text-[#F8F7F4] whitespace-nowrap shrink-0 hover:opacity-85 transition-opacity"
          >
            {siteContent.logoText || settings.storeName}
          </Link>

          {/* Zone 2: Clean 5-Link Single-Line Navigation */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-8 text-[13px] font-medium tracking-wide text-[#4A4945] dark:text-neutral-300"
          >
            {primaryBarLinks.map((link) => {
              const active = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`relative whitespace-nowrap shrink-0 py-1.5 transition-colors after:content-[''] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[1.5px] after:transition-transform after:duration-200 after:origin-left ${
                    active
                      ? 'text-[#141413] dark:text-white after:bg-[#9A6B38] after:scale-x-100'
                      : 'hover:text-[#141413] dark:hover:text-white after:bg-black/40 dark:after:bg-white/50 after:scale-x-0 hover:after:scale-x-100'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Zone 3: Utility Icons & Animated Island Menu Trigger */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(!searchOpen)}
              aria-label="Search products"
              className="w-10 h-10 rounded-full flex items-center justify-center text-[#141413] dark:text-[#F8F7F4] hover:bg-black/[0.05] dark:hover:bg-white/10 transition-colors"
            >
              <Search className="w-[18px] h-[18px]" strokeWidth={1.65} />
            </button>

            <Link
              to="/wishlist"
              aria-label="Wishlist"
              className="relative w-10 h-10 rounded-full flex items-center justify-center text-[#141413] dark:text-[#F8F7F4] hover:bg-black/[0.05] dark:hover:bg-white/10 transition-colors"
            >
              <Heart className="w-[18px] h-[18px]" strokeWidth={1.65} />
              {wishlist.length > 0 && (
                <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-[#9A6B38] text-white text-[10px] font-mono-tabular flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label="Shopping bag"
              className="relative w-10 h-10 rounded-full flex items-center justify-center text-[#141413] dark:text-[#F8F7F4] hover:bg-black/[0.05] dark:hover:bg-white/10 transition-colors"
            >
              <ShoppingBag className="w-[18px] h-[18px]" strokeWidth={1.65} />
              {cartCount > 0 && (
                <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-[#141413] dark:bg-[#F8F7F4] text-[#F8F7F4] dark:text-[#141413] text-[10px] font-mono-tabular flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>

            <Link
              to="/admin"
              aria-label="Admin Account"
              className="hidden sm:flex w-10 h-10 rounded-full items-center justify-center text-[#141413] dark:text-[#F8F7F4] hover:bg-black/[0.05] dark:hover:bg-white/10 transition-colors"
            >
              <User className="w-[18px] h-[18px]" strokeWidth={1.65} />
            </Link>

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="ml-1 inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#141413] dark:bg-[#F8F7F4] text-[#F8F7F4] dark:text-[#141413] text-xs font-medium tracking-wide hover:bg-[#9A6B38] dark:hover:bg-[#C69760] transition-colors whitespace-nowrap shrink-0"
            >
              <span className="hidden sm:inline">{menuOpen ? 'Close' : 'Menu'}</span>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line ref={lineTopRef} x1="4" y1="7" x2="20" y2="7" strokeLinecap="round" />
                <line ref={lineMidRef} x1="4" y1="12" x2="20" y2="12" strokeLinecap="round" />
                <line ref={lineBotRef} x1="4" y1="17" x2="20" y2="17" strokeLinecap="round" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* Backdrop Blur when Island Menu is open */}
      {menuOpen && (
        <div
          onClick={() => setMenuOpen(false)}
          className="fixed inset-0 top-16 bg-black/30 backdrop-blur-sm z-30"
          aria-hidden="true"
        />
      )}

      {/* GSAP Animated Island Navigation Overlay */}
      <div
        ref={islandRef}
        style={{ visibility: 'hidden', opacity: 0 }}
        className={`fixed left-4 right-4 sm:left-auto sm:right-8 top-20 z-40 sm:w-[420px] rounded-2xl border border-black/10 dark:border-white/15 bg-[#F8F7F4]/95 dark:bg-neutral-950/95 backdrop-blur-xl shadow-2xl p-6 ${
          menuOpen ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
      >
        <div ref={islandLinksRef} className="space-y-1">
          <p className="text-[11px] uppercase tracking-widest text-[#6B6A66] dark:text-neutral-400 mb-3">
            Navigation
          </p>
          {fullIslandLinks.map((item) => (
            <Link
              key={item.label}
              to={item.path}
              data-island-link
              onClick={() => setMenuOpen(false)}
              className="flex items-center justify-between py-2.5 px-3 rounded-lg text-base font-medium text-[#141413] dark:text-[#F8F7F4] hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
            >
              <span>{item.label}</span>
              <ArrowRight className="w-4 h-4 opacity-50" />
            </Link>
          ))}

          <div className="pt-4 mt-4 border-t border-black/10 dark:border-white/10">
            <p className="text-[11px] uppercase tracking-widest text-[#6B6A66] dark:text-neutral-400 mb-2.5">
              Collections
            </p>
            <div className="grid grid-cols-2 gap-2">
              {categories.slice(0, 4).map((cat) => (
                <Link
                  key={cat.id}
                  to={`/shop?category=${encodeURIComponent(cat.slug)}`}
                  data-island-link
                  onClick={() => setMenuOpen(false)}
                  className="text-xs py-2 px-3 rounded-lg border border-black/10 dark:border-white/10 hover:border-[#9A6B38] transition-colors truncate"
                >
                  {cat.name}
                </Link>
              ))}
            </div>
          </div>

          <div className="pt-4 mt-4 border-t border-black/10 dark:border-white/10 flex items-center justify-between">
            <Link
              to="/admin"
              onClick={() => setMenuOpen(false)}
              className="text-xs font-medium text-[#6B6A66] dark:text-neutral-400 hover:text-[#141413] dark:hover:text-white transition-colors"
            >
              Admin Console
            </Link>
            <button
              type="button"
              onClick={() =>
                updateSettings({
                  ...settings,
                  theme: settings.theme === 'dark' ? 'light' : 'dark',
                })
              }
              className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg border border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
            >
              {settings.theme === 'dark' ? (
                <>
                  <Sun className="w-3.5 h-3.5" /> Light Mode
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5" /> Dark Mode
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Global Search Bar Dropdown */}
      {searchOpen && (
        <div className="border-b border-black/10 dark:border-white/10 bg-[#F8F7F4] dark:bg-neutral-950 shadow-lg">
          <div className="max-w-3xl mx-auto px-4 py-5">
            <form onSubmit={handleSearchSubmit} className="relative flex items-center gap-3">
              <Search className="w-4 h-4 text-[#6B6A66] shrink-0" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search perfumes, wireless headphones, watches, gifts..."
                className="w-full bg-transparent text-base text-[#141413] dark:text-[#F8F7F4] placeholder:text-[#6B6A66] focus:outline-none"
              />
              <button
                type="submit"
                className="px-4 py-1.5 rounded-lg bg-[#141413] dark:bg-[#F8F7F4] text-[#F8F7F4] dark:text-[#141413] text-xs font-medium whitespace-nowrap shrink-0"
              >
                Search
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
                className="p-2 text-[#6B6A66] hover:text-[#141413] dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </form>

            {searchMatches.length > 0 && (
              <div className="mt-4 pt-4 border-t border-black/10 dark:border-white/10 divide-y divide-black/5 dark:divide-white/5">
                {searchMatches.map((p) => (
                  <Link
                    key={p.id}
                    to={`/products/${p.slug}`}
                    onClick={() => setSearchOpen(false)}
                    className="flex items-center gap-4 py-2.5 hover:bg-black/5 dark:hover:bg-white/5 px-2 rounded-lg transition-colors"
                  >
                    <SafeImage
                      src={p.image}
                      alt={p.name}
                      className="w-12 h-10 rounded-md object-cover shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{p.name}</p>
                      <p className="text-xs text-[#6B6A66] dark:text-neutral-400">
                        {p.categoryName}
                      </p>
                    </div>
                    <span className="font-mono-tabular text-sm shrink-0">
                      {formatPrice(
                        getEffectivePrice(p.price, p.salePrice),
                        settings.currencySymbol
                      )}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
