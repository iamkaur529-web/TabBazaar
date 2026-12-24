export type Language = 'en' | 'hi';

export type PageRoute =
  | 'home'
  | 'all'
  | 'new'
  | 'refurbished'
  | 'used'
  | 'product'
  | 'compare'
  | 'seller'
  | 'affiliate'
  | 'login'
  | 'admin'
  | 'support'
  | 'studio3d';

export type TabletCondition = 'new' | 'refurbished' | 'used';

export type ListingStatus = 'approved' | 'pending' | 'rejected';

export type BrandName =
  | 'Samsung'
  | 'Lenovo'
  | 'Xiaomi'
  | 'Redmi'
  | 'OnePlus'
  | 'Motorola'
  | 'Realme';

export interface Seller {
  id: string;
  businessName: string;
  ownerName: string;
  city: string;
  state: string;
  email: string;
  phone: string;
  gstNumber: string;
  sellerType: 'Retailer' | 'Refurbisher' | 'Individual';
  verified: boolean;
  isDemo: boolean;
  joinedDate: string;
}

export interface TabletSpecs {
  display: string;
  processor: string;
  ram: string;
  storage: string;
  battery: string;
  camera: string;
  os: string;
  connectivity: string;
  weight: string;
}

export interface TabletProduct {
  id: string;
  title: string;
  brand: BrandName;
  model: string;
  condition: TabletCondition;
  conditionGrade: string;
  conditionNoteEn: string;
  conditionNoteHi: string;
  priceINR: number;
  warrantyEn: string;
  warrantyHi: string;
  sellerId: string;
  sellerName: string;
  sellerCity: string;
  sellerVerified: boolean;
  imageUrl?: string;
  imageVariant: 'samsung' | 'lenovo' | 'xiaomi' | 'redmi' | 'oneplus' | 'minimal';
  accentColor: string;
  descriptionEn: string;
  descriptionHi: string;
  specs: TabletSpecs;
  affiliatePartner: string;
  affiliateUrl: string;
  commissionNoteEn: string;
  commissionNoteHi: string;
  isSponsored: boolean;
  isFeatured: boolean;
  isDemo: boolean;
  status: ListingStatus;
  createdAt: string;
  inStock: boolean;
}

export interface ProductEnquiry {
  id: string;
  productId: string;
  productTitle: string;
  customerName: string;
  phone: string;
  email: string;
  city: string;
  message: string;
  status: 'open' | 'resolved';
  createdAt: string;
}

export interface SupportTicket {
  id: string;
  name: string;
  email: string;
  topic: string;
  message: string;
  status: 'open' | 'resolved';
  createdAt: string;
}

export interface CustomerUser {
  name: string;
  email: string;
  city: string;
  phone: string;
  signedInAt: string;
}

export interface AffiliateClickLog {
  id: string;
  productId: string;
  productTitle: string;
  partner: string;
  clickedAt: string;
}

export interface PlatformFees {
  feesEnabled: boolean;
  listingFeeINR: number;
  commissionPercent: number;
  sponsoredFeeINR: number;
}

export interface ToastMessage {
  id: string;
  text: string;
  tone: 'info' | 'success' | 'warning';
}
