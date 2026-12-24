import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  AffiliateClickLog,
  CustomerUser,
  Language,
  ListingStatus,
  PageRoute,
  PlatformFees,
  ProductEnquiry,
  Seller,
  SupportTicket,
  TabletProduct,
  ToastMessage,
} from '../types/marketplace';
import {
  INITIAL_ENQUIRIES,
  INITIAL_FEES,
  INITIAL_PRODUCTS,
  INITIAL_SELLERS,
  INITIAL_TICKETS,
} from '../data/demoData';
import { getTranslations, TranslationDict } from '../data/translations';
import { generateId } from '../utils/format';

const STORAGE_KEY = 'tabletsasta_demo_state_v1';

interface PersistedData {
  lang: Language;
  products: TabletProduct[];
  sellers: Seller[];
  enquiries: ProductEnquiry[];
  tickets: SupportTicket[];
  wishlistIds: string[];
  compareIds: string[];
  user: CustomerUser | null;
  affiliateClicks: AffiliateClickLog[];
  fees: PlatformFees;
}

function loadInitialData(): PersistedData {
  const defaults: PersistedData = {
    lang: 'en',
    products: INITIAL_PRODUCTS,
    sellers: INITIAL_SELLERS,
    enquiries: INITIAL_ENQUIRIES,
    tickets: INITIAL_TICKETS,
    wishlistIds: ['TAB-101', 'TAB-105'],
    compareIds: ['TAB-101', 'TAB-102'],
    user: null,
    affiliateClicks: [],
    fees: INITIAL_FEES,
  };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<PersistedData>;
    return {
      ...defaults,
      ...parsed,
      fees: { ...INITIAL_FEES, ...(parsed.fees ?? {}) },
    };
  } catch {
    return defaults;
  }
}

interface MarketplaceContextValue {
  lang: Language;
  t: TranslationDict;
  toggleLanguage: () => void;
  setLanguage: (lang: Language) => void;
  route: PageRoute;
  selectedProductId: string | null;
  brandFilterPreset: string;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  navigate: (route: PageRoute, opts?: { productId?: string; brand?: string }) => void;
  products: TabletProduct[];
  sellers: Seller[];
  enquiries: ProductEnquiry[];
  tickets: SupportTicket[];
  wishlistIds: string[];
  compareIds: string[];
  user: CustomerUser | null;
  affiliateClicks: AffiliateClickLog[];
  fees: PlatformFees;
  toggleWishlist: (productId: string) => void;
  toggleCompare: (productId: string) => void;
  setCompareSlot: (index: number, productId: string | null) => void;
  clearCompare: () => void;
  addEnquiry: (payload: Omit<ProductEnquiry, 'id' | 'status' | 'createdAt'>) => void;
  resolveEnquiry: (id: string) => void;
  addTicket: (payload: Omit<SupportTicket, 'id' | 'status' | 'createdAt'>) => void;
  resolveTicket: (id: string) => void;
  registerSeller: (payload: Omit<Seller, 'id' | 'verified' | 'isDemo' | 'joinedDate'>) => Seller;
  toggleSellerVerified: (id: string) => void;
  submitProduct: (
    payload: Omit<TabletProduct, 'id' | 'isDemo' | 'status' | 'createdAt' | 'inStock' | 'isFeatured'>
  ) => void;
  updateProductStatus: (id: string, status: ListingStatus) => void;
  toggleProductSponsored: (id: string) => void;
  deleteProduct: (id: string) => void;
  updateFees: (next: PlatformFees) => void;
  signInDemo: (user: Omit<CustomerUser, 'signedInAt'>) => void;
  signOutDemo: () => void;
  affiliatePreviewProduct: TabletProduct | null;
  openAffiliatePreview: (product: TabletProduct) => void;
  closeAffiliatePreview: () => void;
  logAffiliateClick: (product: TabletProduct) => void;
  resetDemoData: () => void;
  toasts: ToastMessage[];
  pushToast: (text: string, tone?: ToastMessage['tone']) => void;
  dismissToast: (id: string) => void;
}

const MarketplaceContext = createContext<MarketplaceContextValue | null>(null);

export function MarketplaceProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<PersistedData>(() => loadInitialData());
  const [route, setRoute] = useState<PageRoute>('home');
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [brandFilterPreset, setBrandFilterPreset] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [affiliatePreviewProduct, setAffiliatePreviewProduct] = useState<TabletProduct | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage quota errors in demo mode
    }
  }, [data]);

  useEffect(() => {
    document.documentElement.lang = data.lang === 'hi' ? 'hi' : 'en';
  }, [data.lang]);

  const pushToast = useCallback((text: string, tone: ToastMessage['tone'] = 'info') => {
    const id = generateId('TST');
    setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3400);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const toggleLanguage = useCallback(() => {
    setData((prev) => ({ ...prev, lang: prev.lang === 'en' ? 'hi' : 'en' }));
  }, []);

  const setLanguage = useCallback((lang: Language) => {
    setData((prev) => ({ ...prev, lang }));
  }, []);

  const navigate = useCallback((nextRoute: PageRoute, opts?: { productId?: string; brand?: string }) => {
    setRoute(nextRoute);
    if (opts?.productId !== undefined) {
      setSelectedProductId(opts.productId);
    }
    if (opts?.brand !== undefined) {
      setBrandFilterPreset(opts.brand);
    } else if (nextRoute === 'all' || nextRoute === 'new' || nextRoute === 'refurbished' || nextRoute === 'used') {
      setBrandFilterPreset('ALL');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const toggleWishlist = useCallback(
    (productId: string) => {
      setData((prev) => {
        const exists = prev.wishlistIds.includes(productId);
        const wishlistIds = exists
          ? prev.wishlistIds.filter((id) => id !== productId)
          : [...prev.wishlistIds, productId];
        pushToast(
          prev.lang === 'hi'
            ? exists
              ? 'विशलिस्ट से हटाया गया'
              : 'विशलिस्ट में जोड़ा गया'
            : exists
              ? 'Removed from wishlist'
              : 'Saved to wishlist',
          exists ? 'info' : 'success'
        );
        return { ...prev, wishlistIds };
      });
    },
    [pushToast]
  );

  const toggleCompare = useCallback(
    (productId: string) => {
      setData((prev) => {
        const exists = prev.compareIds.includes(productId);
        if (exists) {
          pushToast(
            prev.lang === 'hi' ? 'तुलना सूची से हटाया गया' : 'Removed from compare list',
            'info'
          );
          return { ...prev, compareIds: prev.compareIds.filter((id) => id !== productId) };
        }
        if (prev.compareIds.length >= 3) {
          pushToast(
            prev.lang === 'hi'
              ? 'एक साथ अधिकतम 3 टैबलेट की तुलना हो सकती है'
              : 'You can compare up to 3 tablets at a time',
            'warning'
          );
          return prev;
        }
        pushToast(
          prev.lang === 'hi' ? 'तुलना सूची में जोड़ा गया' : 'Added to compare list',
          'success'
        );
        return { ...prev, compareIds: [...prev.compareIds, productId] };
      });
    },
    [pushToast]
  );

  const setCompareSlot = useCallback((index: number, productId: string | null) => {
    setData((prev) => {
      const next = [...prev.compareIds];
      if (!productId) {
        next.splice(index, 1);
        return { ...prev, compareIds: next };
      }
      const deduped = next.filter((id, i) => id !== productId || i === index);
      deduped[index] = productId;
      return { ...prev, compareIds: deduped.filter(Boolean).slice(0, 3) };
    });
  }, []);

  const clearCompare = useCallback(() => {
    setData((prev) => ({ ...prev, compareIds: [] }));
  }, []);

  const addEnquiry = useCallback(
    (payload: Omit<ProductEnquiry, 'id' | 'status' | 'createdAt'>) => {
      const entry: ProductEnquiry = {
        ...payload,
        id: generateId('ENQ'),
        status: 'open',
        createdAt: new Date().toISOString(),
      };
      setData((prev) => ({ ...prev, enquiries: [entry, ...prev.enquiries] }));
      pushToast(
        data.lang === 'hi' ? 'पूछताछ सेव हो गई (DEMO)' : 'Enquiry saved in DEMO inbox',
        'success'
      );
    },
    [data.lang, pushToast]
  );

  const resolveEnquiry = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      enquiries: prev.enquiries.map((item) =>
        item.id === id ? { ...item, status: item.status === 'open' ? 'resolved' : 'open' } : item
      ),
    }));
  }, []);

  const addTicket = useCallback(
    (payload: Omit<SupportTicket, 'id' | 'status' | 'createdAt'>) => {
      const entry: SupportTicket = {
        ...payload,
        id: generateId('SUP'),
        status: 'open',
        createdAt: new Date().toISOString(),
      };
      setData((prev) => ({ ...prev, tickets: [entry, ...prev.tickets] }));
      pushToast(
        data.lang === 'hi' ? 'संदेश भेजा गया (DEMO)' : 'Support message sent (DEMO)',
        'success'
      );
    },
    [data.lang, pushToast]
  );

  const resolveTicket = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      tickets: prev.tickets.map((item) =>
        item.id === id ? { ...item, status: item.status === 'open' ? 'resolved' : 'open' } : item
      ),
    }));
  }, []);

  const registerSeller = useCallback(
    (payload: Omit<Seller, 'id' | 'verified' | 'isDemo' | 'joinedDate'>): Seller => {
      const newSeller: Seller = {
        ...payload,
        id: generateId('SEL'),
        verified: false,
        isDemo: true,
        joinedDate: new Date().toISOString(),
      };
      setData((prev) => ({ ...prev, sellers: [newSeller, ...prev.sellers] }));
      pushToast(
        data.lang === 'hi'
          ? 'विक्रेता पंजीकरण समीक्षा के लिए जमा हुआ'
          : 'Seller registration submitted for review',
        'success'
      );
      return newSeller;
    },
    [data.lang, pushToast]
  );

  const toggleSellerVerified = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      sellers: prev.sellers.map((s) => (s.id === id ? { ...s, verified: !s.verified } : s)),
      products: prev.products.map((p) => {
        if (p.sellerId !== id) return p;
        const target = prev.sellers.find((s) => s.id === id);
        return target ? { ...p, sellerVerified: !target.verified } : p;
      }),
    }));
  }, []);

  const submitProduct = useCallback(
    (
      payload: Omit<TabletProduct, 'id' | 'isDemo' | 'status' | 'createdAt' | 'inStock' | 'isFeatured'>
    ) => {
      const next: TabletProduct = {
        ...payload,
        id: generateId('TAB'),
        isDemo: true,
        status: 'pending',
        inStock: true,
        isFeatured: false,
        createdAt: new Date().toISOString(),
      };
      setData((prev) => ({ ...prev, products: [next, ...prev.products] }));
      pushToast(
        data.lang === 'hi'
          ? 'लिस्टिंग एडमिन स्वीकृति के लिए भेजी गई'
          : 'Listing submitted to Admin approval queue',
        'success'
      );
    },
    [data.lang, pushToast]
  );

  const updateProductStatus = useCallback((id: string, status: ListingStatus) => {
    setData((prev) => ({
      ...prev,
      products: prev.products.map((p) => (p.id === id ? { ...p, status } : p)),
    }));
  }, []);

  const toggleProductSponsored = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      products: prev.products.map((p) =>
        p.id === id ? { ...p, isSponsored: !p.isSponsored } : p
      ),
    }));
  }, []);

  const deleteProduct = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      products: prev.products.filter((p) => p.id !== id),
      wishlistIds: prev.wishlistIds.filter((wid) => wid !== id),
      compareIds: prev.compareIds.filter((cid) => cid !== id),
    }));
  }, []);

  const updateFees = useCallback(
    (next: PlatformFees) => {
      setData((prev) => ({ ...prev, fees: next }));
      pushToast(
        data.lang === 'hi' ? 'शुल्क सेटिंग्स अपडेट हुईं' : 'Fee settings updated',
        'success'
      );
    },
    [data.lang, pushToast]
  );

  const signInDemo = useCallback(
    (user: Omit<CustomerUser, 'signedInAt'>) => {
      setData((prev) => ({
        ...prev,
        user: { ...user, signedInAt: new Date().toISOString() },
      }));
      pushToast(
        data.lang === 'hi' ? `स्वागत है, ${user.name} (DEMO)` : `Signed in as ${user.name} (DEMO)`,
        'success'
      );
    },
    [data.lang, pushToast]
  );

  const signOutDemo = useCallback(() => {
    setData((prev) => ({ ...prev, user: null }));
    pushToast(data.lang === 'hi' ? 'लॉग आउट हो गए' : 'Signed out', 'info');
  }, [data.lang, pushToast]);

  const openAffiliatePreview = useCallback((product: TabletProduct) => {
    setAffiliatePreviewProduct(product);
  }, []);

  const closeAffiliatePreview = useCallback(() => {
    setAffiliatePreviewProduct(null);
  }, []);

  const logAffiliateClick = useCallback(
    (product: TabletProduct) => {
      const log: AffiliateClickLog = {
        id: generateId('AFF'),
        productId: product.id,
        productTitle: product.title,
        partner: product.affiliatePartner || 'Approved Partner (DEMO)',
        clickedAt: new Date().toISOString(),
      };
      setData((prev) => ({
        ...prev,
        affiliateClicks: [log, ...prev.affiliateClicks].slice(0, 50),
      }));
      setAffiliatePreviewProduct(null);
      pushToast(
        data.lang === 'hi'
          ? 'डेमो एफिलिएट क्लिक लॉग किया गया (कोई बाहरी चार्ज नहीं)'
          : 'Demo affiliate click logged (no real charge)',
        'success'
      );
    },
    [data.lang, pushToast]
  );

  const resetDemoData = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setData({
      lang: data.lang,
      products: INITIAL_PRODUCTS,
      sellers: INITIAL_SELLERS,
      enquiries: INITIAL_ENQUIRIES,
      tickets: INITIAL_TICKETS,
      wishlistIds: ['TAB-101', 'TAB-105'],
      compareIds: ['TAB-101', 'TAB-102'],
      user: null,
      affiliateClicks: [],
      fees: INITIAL_FEES,
    });
    pushToast(
      data.lang === 'hi' ? 'सभी डेमो डेटा रीसेट हो गया' : 'Demo data reset to defaults',
      'info'
    );
  }, [data.lang, pushToast]);

  const t = getTranslations(data.lang);

  return (
    <MarketplaceContext.Provider
      value={{
        lang: data.lang,
        t,
        toggleLanguage,
        setLanguage,
        route,
        selectedProductId,
        brandFilterPreset,
        searchQuery,
        setSearchQuery,
        navigate,
        products: data.products,
        sellers: data.sellers,
        enquiries: data.enquiries,
        tickets: data.tickets,
        wishlistIds: data.wishlistIds,
        compareIds: data.compareIds,
        user: data.user,
        affiliateClicks: data.affiliateClicks,
        fees: data.fees,
        toggleWishlist,
        toggleCompare,
        setCompareSlot,
        clearCompare,
        addEnquiry,
        resolveEnquiry,
        addTicket,
        resolveTicket,
        registerSeller,
        toggleSellerVerified,
        submitProduct,
        updateProductStatus,
        toggleProductSponsored,
        deleteProduct,
        updateFees,
        signInDemo,
        signOutDemo,
        affiliatePreviewProduct,
        openAffiliatePreview,
        closeAffiliatePreview,
        logAffiliateClick,
        resetDemoData,
        toasts,
        pushToast,
        dismissToast,
      }}
    >
      {children}
    </MarketplaceContext.Provider>
  );
}

export function useMarketplace(): MarketplaceContextValue {
  const ctx = useContext(MarketplaceContext);
  if (!ctx) {
    throw new Error('useMarketplace must be used inside MarketplaceProvider');
  }
  return ctx;
}
