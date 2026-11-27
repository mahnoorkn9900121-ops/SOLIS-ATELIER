import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  DEFAULT_CATEGORIES,
  DEFAULT_HOMEPAGE_SETTINGS,
  DEFAULT_PRODUCTS,
  DEFAULT_REVIEWS,
  DEFAULT_SITE_CONTENT,
  DEFAULT_STORE_SETTINGS,
} from '../lib/products/defaultCatalog.ts';
import {
  STORAGE_KEYS,
  isArrayGuard,
  isObjectGuard,
  readFromStorage,
  writeToStorage,
} from '../lib/storage/localStorage.ts';
import { getEffectivePrice } from '../lib/utils/format.ts';
import type {
  CartItem,
  Category,
  ChatMessage,
  HomepageSettings,
  OrderItemSnapshot,
  OrderRecord,
  OrderStatus,
  Product,
  ProductReview,
  SiteContent,
  StoreSettings,
} from '../types/store.ts';

export interface ToastMessage {
  id: string;
  message: string;
  variant: 'success' | 'info' | 'error';
}

interface StoreContextValue {
  hydrated: boolean;
  products: Product[];
  categories: Category[];
  cart: CartItem[];
  wishlist: string[];
  recentlyViewed: string[];
  orders: OrderRecord[];
  reviews: ProductReview[];
  homepage: HomepageSettings;
  siteContent: SiteContent;
  settings: StoreSettings;
  chatHistory: ChatMessage[];
  cartOpen: boolean;
  searchOpen: boolean;
  toasts: ToastMessage[];

  setCartOpen: (open: boolean) => void;
  setSearchOpen: (open: boolean) => void;
  showToast: (message: string, variant?: 'success' | 'info' | 'error') => void;
  dismissToast: (id: string) => void;

  // Cart
  addToCart: (productId: string, quantity?: number) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  cartCount: number;
  cartSubtotal: number;
  cartShipping: number;
  cartTotal: number;

  // Wishlist & History
  toggleWishlist: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;
  trackRecentlyViewed: (productId: string) => void;

  // Reviews
  addProductReview: (productId: string, author: string, rating: number, comment: string) => void;

  // Orders
  createOrderRecord: (details: {
    customerName: string;
    customerPhone: string;
    customerAddress: string;
    notes: string;
  }) => OrderRecord | null;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;

  // Admin CRUD
  addProduct: (product: Product) => void;
  updateProduct: (product: Product) => void;
  deleteProduct: (productId: string) => void;
  addCategory: (category: Category) => void;
  updateCategory: (category: Category) => void;
  deleteCategory: (categoryId: string) => void;
  updateHomepage: (next: HomepageSettings) => void;
  updateSiteContent: (next: SiteContent) => void;
  updateSettings: (next: StoreSettings) => void;
  setChatHistory: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  clearChatHistory: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function createWelcomeMessage(storeName: string): ChatMessage {
  return {
    id: 'msg-welcome',
    role: 'assistant',
    text: `Welcome to ${storeName}. Ask me to locate fragrances, acoustic hardware, pieces under Rs. 5,000, gift suggestions, or compare products.`,
    suggestedQueries: [
      'Show me all perfumes',
      'Find products under Rs. 5,000',
      'Do you have wireless headphones?',
      'Which products are on sale?',
    ],
    createdAt: new Date().toISOString(),
  };
}

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [hydrated, setHydrated] = useState(false);

  const [products, setProducts] = useState<Product[]>(DEFAULT_PRODUCTS);
  const [categories, setCategories] = useState<Category[]>(DEFAULT_CATEGORIES);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [recentlyViewed, setRecentlyViewed] = useState<string[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [reviews, setReviews] = useState<ProductReview[]>(DEFAULT_REVIEWS);
  const [homepage, setHomepage] = useState<HomepageSettings>(DEFAULT_HOMEPAGE_SETTINGS);
  const [siteContent, setSiteContent] = useState<SiteContent>(DEFAULT_SITE_CONTENT);
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_STORE_SETTINGS);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([
    createWelcomeMessage(DEFAULT_STORE_SETTINGS.storeName),
  ]);

  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const didHydrateRef = useRef(false);

  // Hydrate cleanly on mount
  useEffect(() => {
    const storedProducts = readFromStorage<Product[]>(
      STORAGE_KEYS.PRODUCTS,
      DEFAULT_PRODUCTS,
      isArrayGuard
    );
    const storedCategories = readFromStorage<Category[]>(
      STORAGE_KEYS.CATEGORIES,
      DEFAULT_CATEGORIES,
      isArrayGuard
    );
    const storedCart = readFromStorage<CartItem[]>(STORAGE_KEYS.CART, [], isArrayGuard);
    const storedWishlist = readFromStorage<string[]>(STORAGE_KEYS.WISHLIST, [], isArrayGuard);
    const storedRecent = readFromStorage<string[]>(
      STORAGE_KEYS.RECENTLY_VIEWED,
      [],
      isArrayGuard
    );
    const storedOrders = readFromStorage<OrderRecord[]>(STORAGE_KEYS.ORDERS, [], isArrayGuard);
    const storedReviews = readFromStorage<ProductReview[]>(
      STORAGE_KEYS.REVIEWS,
      DEFAULT_REVIEWS,
      isArrayGuard
    );
    const storedHomepage = readFromStorage<HomepageSettings>(
      STORAGE_KEYS.HOMEPAGE,
      DEFAULT_HOMEPAGE_SETTINGS,
      isObjectGuard
    );
    const storedSiteContent = readFromStorage<SiteContent>(
      STORAGE_KEYS.SITE_CONTENT,
      DEFAULT_SITE_CONTENT,
      isObjectGuard
    );
    const storedSettings = readFromStorage<StoreSettings>(
      STORAGE_KEYS.SETTINGS,
      DEFAULT_STORE_SETTINGS,
      isObjectGuard
    );
    const storedChat = readFromStorage<ChatMessage[]>(
      STORAGE_KEYS.CHAT_HISTORY,
      [createWelcomeMessage(storedSettings.storeName || DEFAULT_STORE_SETTINGS.storeName)],
      isArrayGuard
    );

    const defaultGalleryMap = new Map(DEFAULT_PRODUCTS.map((dp) => [dp.id, dp.gallery || [dp.image]]));
    const hydratedProducts = (storedProducts.length > 0 ? storedProducts : DEFAULT_PRODUCTS).map(
      (p) => ({
        ...p,
        gallery:
          Array.isArray(p.gallery) && p.gallery.length > 0
            ? p.gallery
            : defaultGalleryMap.get(p.id) || [p.image],
      })
    );

    setProducts(hydratedProducts);
    setCategories(storedCategories.length > 0 ? storedCategories : DEFAULT_CATEGORIES);
    setCart(storedCart);
    setWishlist(storedWishlist);
    setRecentlyViewed(storedRecent);
    setOrders(storedOrders);
    setReviews(storedReviews);
    setHomepage({ ...DEFAULT_HOMEPAGE_SETTINGS, ...storedHomepage });
    setSiteContent({
      ...DEFAULT_SITE_CONTENT,
      ...storedSiteContent,
      socialLinks: {
        ...DEFAULT_SITE_CONTENT.socialLinks,
        ...(storedSiteContent.socialLinks || {}),
      },
    });
    setSettings({ ...DEFAULT_STORE_SETTINGS, ...storedSettings });
    setChatHistory(
      storedChat.length > 0
        ? storedChat
        : [createWelcomeMessage(storedSettings.storeName || DEFAULT_STORE_SETTINGS.storeName)]
    );

    didHydrateRef.current = true;
    setHydrated(true);

    const handleStorageSync = (e: StorageEvent) => {
      if (e.key === STORAGE_KEYS.PRODUCTS && e.newValue) {
        try {
          const next = JSON.parse(e.newValue);
          if (Array.isArray(next)) setProducts(next);
        } catch {
          // Ignore invalid external storage payload
        }
      }
      if (e.key === STORAGE_KEYS.CATEGORIES && e.newValue) {
        try {
          const next = JSON.parse(e.newValue);
          if (Array.isArray(next)) setCategories(next);
        } catch {
          // Ignore
        }
      }
      if (e.key === STORAGE_KEYS.SETTINGS && e.newValue) {
        try {
          const next = JSON.parse(e.newValue);
          if (next && typeof next === 'object') setSettings({ ...DEFAULT_STORE_SETTINGS, ...next });
        } catch {
          // Ignore
        }
      }
    };

    window.addEventListener('storage', handleStorageSync);
    return () => window.removeEventListener('storage', handleStorageSync);
  }, []);

  // Apply light/dark theme to <html>
  useEffect(() => {
    if (!didHydrateRef.current) return;
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [settings.theme, hydrated]);

  // Persist slices only after initial hydration
  useEffect(() => {
    if (didHydrateRef.current) writeToStorage(STORAGE_KEYS.PRODUCTS, products);
  }, [products]);

  useEffect(() => {
    if (didHydrateRef.current) writeToStorage(STORAGE_KEYS.CATEGORIES, categories);
  }, [categories]);

  useEffect(() => {
    if (didHydrateRef.current) writeToStorage(STORAGE_KEYS.CART, cart);
  }, [cart]);

  useEffect(() => {
    if (didHydrateRef.current) writeToStorage(STORAGE_KEYS.WISHLIST, wishlist);
  }, [wishlist]);

  useEffect(() => {
    if (didHydrateRef.current) writeToStorage(STORAGE_KEYS.RECENTLY_VIEWED, recentlyViewed);
  }, [recentlyViewed]);

  useEffect(() => {
    if (didHydrateRef.current) writeToStorage(STORAGE_KEYS.ORDERS, orders);
  }, [orders]);

  useEffect(() => {
    if (didHydrateRef.current) writeToStorage(STORAGE_KEYS.REVIEWS, reviews);
  }, [reviews]);

  useEffect(() => {
    if (didHydrateRef.current) writeToStorage(STORAGE_KEYS.HOMEPAGE, homepage);
  }, [homepage]);

  useEffect(() => {
    if (didHydrateRef.current) writeToStorage(STORAGE_KEYS.SITE_CONTENT, siteContent);
  }, [siteContent]);

  useEffect(() => {
    if (didHydrateRef.current) writeToStorage(STORAGE_KEYS.SETTINGS, settings);
  }, [settings]);

  useEffect(() => {
    if (didHydrateRef.current) writeToStorage(STORAGE_KEYS.CHAT_HISTORY, chatHistory);
  }, [chatHistory]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message: string, variant: 'success' | 'info' | 'error' = 'success') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-2), { id, message, variant }]);
      window.setTimeout(() => {
        dismissToast(id);
      }, 3200);
    },
    [dismissToast]
  );

  const addToCart = useCallback(
    (productId: string, quantity = 1) => {
      const product = products.find((p) => p.id === productId);
      if (!product) return;
      if (product.stock <= 0) {
        showToast(`${product.name} is currently out of stock.`, 'error');
        return;
      }
      setCart((prev) => {
        const existing = prev.find((item) => item.productId === productId);
        if (existing) {
          const nextQty = Math.min(product.stock, existing.quantity + quantity);
          return prev.map((item) =>
            item.productId === productId ? { ...item, quantity: nextQty } : item
          );
        }
        return [...prev, { productId, quantity: Math.min(product.stock, Math.max(1, quantity)) }];
      });
      showToast(`Added ${product.name} to your bag.`);
    },
    [products, showToast]
  );

  const updateCartQuantity = useCallback(
    (productId: string, quantity: number) => {
      const product = products.find((p) => p.id === productId);
      if (quantity <= 0) {
        setCart((prev) => prev.filter((item) => item.productId !== productId));
        return;
      }
      const maxStock = product ? product.stock : 99;
      setCart((prev) =>
        prev.map((item) =>
          item.productId === productId
            ? { ...item, quantity: Math.min(Math.max(1, quantity), maxStock) }
            : item
        )
      );
    },
    [products]
  );

  const removeFromCart = useCallback((productId: string) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartSubtotal = useMemo(() => {
    return cart.reduce((sum, item) => {
      const product = products.find((p) => p.id === item.productId);
      if (!product) return sum;
      return sum + getEffectivePrice(product.price, product.salePrice) * item.quantity;
    }, 0);
  }, [cart, products]);

  const cartShipping = useMemo(() => {
    if (cartSubtotal === 0) return 0;
    return cartSubtotal >= settings.freeShippingThreshold ? 0 : settings.standardShippingFee;
  }, [cartSubtotal, settings.freeShippingThreshold, settings.standardShippingFee]);

  const cartTotal = useMemo(() => cartSubtotal + cartShipping, [cartSubtotal, cartShipping]);

  const toggleWishlist = useCallback(
    (productId: string) => {
      const product = products.find((p) => p.id === productId);
      setWishlist((prev) => {
        const exists = prev.includes(productId);
        if (exists) {
          if (product) showToast(`Removed ${product.name} from saved items.`, 'info');
          return prev.filter((id) => id !== productId);
        }
        if (product) showToast(`Saved ${product.name} to wishlist.`);
        return [...prev, productId];
      });
    },
    [products, showToast]
  );

  const isInWishlist = useCallback(
    (productId: string) => wishlist.includes(productId),
    [wishlist]
  );

  const trackRecentlyViewed = useCallback((productId: string) => {
    setRecentlyViewed((prev) => [productId, ...prev.filter((id) => id !== productId)].slice(0, 6));
  }, []);

  const addProductReview = useCallback(
    (productId: string, author: string, rating: number, comment: string) => {
      const newReview: ProductReview = {
        id: `rev-${Date.now()}`,
        productId,
        author: author.trim(),
        rating: Math.max(1, Math.min(5, rating)),
        comment: comment.trim(),
        createdAt: new Date().toISOString(),
      };
      setReviews((prev) => {
        const next = [newReview, ...prev];
        const productReviews = next.filter((r) => r.productId === productId);
        const avg =
          productReviews.reduce((acc, r) => acc + r.rating, 0) /
          Math.max(1, productReviews.length);
        setProducts((currProducts) =>
          currProducts.map((p) =>
            p.id === productId
              ? {
                  ...p,
                  rating: Number(avg.toFixed(1)),
                  reviewCount: productReviews.length,
                }
              : p
          )
        );
        return next;
      });
      showToast('Thank you for sharing your review.');
    },
    [showToast]
  );

  const createOrderRecord = useCallback(
    (details: {
      customerName: string;
      customerPhone: string;
      customerAddress: string;
      notes: string;
    }): OrderRecord | null => {
      if (cart.length === 0) return null;
      const itemSnapshots: OrderItemSnapshot[] = [];
      for (const ci of cart) {
        const product = products.find((p) => p.id === ci.productId);
        if (!product) continue;
        itemSnapshots.push({
          productId: product.id,
          name: product.name,
          price: getEffectivePrice(product.price, product.salePrice),
          quantity: ci.quantity,
          image: product.image,
        });
      }
      if (itemSnapshots.length === 0) return null;

      const order: OrderRecord = {
        id: `ord-${Date.now()}`,
        orderNumber: `SA-${Math.floor(1000 + Math.random() * 9000)}`,
        customerName: details.customerName.trim() || 'Guest Customer',
        customerPhone: details.customerPhone.trim(),
        customerAddress: details.customerAddress.trim(),
        notes: details.notes.trim(),
        items: itemSnapshots,
        subtotal: cartSubtotal,
        shippingFee: cartShipping,
        total: cartTotal,
        status: 'Pending',
        channel: 'WhatsApp',
        createdAt: new Date().toISOString(),
      };
      setOrders((prev) => [order, ...prev]);
      return order;
    },
    [cart, products, cartSubtotal, cartShipping, cartTotal]
  );

  const updateOrderStatus = useCallback(
    (orderId: string, status: OrderStatus) => {
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
      showToast(`Order updated to ${status}.`);
    },
    [showToast]
  );

  const addProduct = useCallback(
    (product: Product) => {
      setProducts((prev) => [product, ...prev]);
      showToast(`Created product "${product.name}".`);
    },
    [showToast]
  );

  const updateProduct = useCallback(
    (product: Product) => {
      setProducts((prev) => prev.map((p) => (p.id === product.id ? product : p)));
      showToast(`Updated "${product.name}".`);
    },
    [showToast]
  );

  const deleteProduct = useCallback(
    (productId: string) => {
      setProducts((prev) => prev.filter((p) => p.id !== productId));
      setCart((prev) => prev.filter((c) => c.productId !== productId));
      setWishlist((prev) => prev.filter((id) => id !== productId));
      showToast('Product removed from catalog.', 'info');
    },
    [showToast]
  );

  const addCategory = useCallback(
    (category: Category) => {
      setCategories((prev) => [...prev, category]);
      showToast(`Created category "${category.name}".`);
    },
    [showToast]
  );

  const updateCategory = useCallback(
    (category: Category) => {
      setCategories((prev) => prev.map((c) => (c.id === category.id ? category : c)));
      setProducts((prev) =>
        prev.map((p) =>
          p.categoryId === category.id ? { ...p, categoryName: category.name } : p
        )
      );
      showToast(`Updated category "${category.name}".`);
    },
    [showToast]
  );

  const deleteCategory = useCallback(
    (categoryId: string) => {
      setCategories((prev) => prev.filter((c) => c.id !== categoryId));
      showToast('Category deleted.', 'info');
    },
    [showToast]
  );

  const updateHomepage = useCallback(
    (next: HomepageSettings) => {
      setHomepage(next);
      showToast('Homepage configuration saved.');
    },
    [showToast]
  );

  const updateSiteContent = useCallback(
    (next: SiteContent) => {
      setSiteContent(next);
      showToast('Site content updated.');
    },
    [showToast]
  );

  const updateSettings = useCallback(
    (next: StoreSettings) => {
      setSettings(next);
      showToast('Store settings saved.');
    },
    [showToast]
  );

  const clearChatHistory = useCallback(() => {
    setChatHistory([createWelcomeMessage(settings.storeName)]);
  }, [settings.storeName]);

  const value: StoreContextValue = {
    hydrated,
    products,
    categories,
    cart,
    wishlist,
    recentlyViewed,
    orders,
    reviews,
    homepage,
    siteContent,
    settings,
    chatHistory,
    cartOpen,
    searchOpen,
    toasts,
    setCartOpen,
    setSearchOpen,
    showToast,
    dismissToast,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    cartCount,
    cartSubtotal,
    cartShipping,
    cartTotal,
    toggleWishlist,
    isInWishlist,
    trackRecentlyViewed,
    addProductReview,
    createOrderRecord,
    updateOrderStatus,
    addProduct,
    updateProduct,
    deleteProduct,
    addCategory,
    updateCategory,
    deleteCategory,
    updateHomepage,
    updateSiteContent,
    updateSettings,
    setChatHistory,
    clearChatHistory,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside StoreProvider');
  }
  return ctx;
}
