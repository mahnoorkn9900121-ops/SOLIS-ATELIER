export interface ProductSpecification {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  description: string;
  categoryId: string;
  categoryName: string;
  price: number;
  salePrice?: number | null;
  image: string;
  gallery?: string[];
  stock: number;
  rating: number;
  reviewCount: number;
  color: string;
  tags: string[];
  specifications: ProductSpecification[];
  featured: boolean;
  newArrival: boolean;
  bestSeller: boolean;
  createdAt: string;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string;
  image: string;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export interface OrderItemSnapshot {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
}

export type OrderStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Processing'
  | 'Shipped'
  | 'Delivered'
  | 'Cancelled';

export interface OrderRecord {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  notes: string;
  items: OrderItemSnapshot[];
  subtotal: number;
  shippingFee: number;
  total: number;
  status: OrderStatus;
  channel: 'WhatsApp';
  createdAt: string;
}

export interface ProductReview {
  id: string;
  productId: string;
  author: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface HomepageSettings {
  heroEyebrow: string;
  heroHeading: string;
  heroDescription: string;
  heroImage: string;
  heroCtaLabel: string;
  promoBannerEnabled: boolean;
  promoBannerText: string;
  featuredSectionTitle: string;
  featuredSectionSubtitle: string;
  loopGalleryTitle: string;
  loopGallerySubtitle: string;
  flipGalleryTitle: string;
  flipGallerySubtitle: string;
  storyHeading: string;
  storyBody: string;
  showFeaturedSlider: boolean;
  showLoopGallery: boolean;
  showFlipGallery: boolean;
  showStorySection: boolean;
}

export interface SocialLinks {
  facebook: string;
  instagram: string;
  tiktok: string;
  youtube: string;
  whatsapp: string;
  pinterest: string;
}

export interface NavLinkItem {
  label: string;
  path: string;
}

export interface SiteContent {
  brandName: string;
  tagline: string;
  logoText: string;
  aboutHeading: string;
  aboutParagraphs: string[];
  craftsmanshipQuote: string;
  contactEmail: string;
  contactPhone: string;
  contactAddress: string;
  contactHours: string;
  footerSummary: string;
  socialLinks: SocialLinks;
  navigationLinks: NavLinkItem[];
}

export interface StoreSettings {
  storeName: string;
  currencySymbol: string;
  whatsappNumber: string;
  contactEmail: string;
  freeShippingThreshold: number;
  standardShippingFee: number;
  shippingInfo: string;
  returnPolicy: string;
  privacySummary: string;
  theme: 'light' | 'dark';
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  matchedProductIds?: string[];
  suggestedQueries?: string[];
  comparisonSummary?: string;
  createdAt: string;
}

export interface AdminAuthStatus {
  authenticated: boolean;
  email: string | null;
  needsSetup: boolean;
  envConfigured: boolean;
}
