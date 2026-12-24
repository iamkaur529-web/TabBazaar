import { useEffect } from 'react';
import { MarketplaceProvider, useMarketplace } from './context/MarketplaceContext';
import { Layout } from './components/Layout';
import { AffiliateModal } from './components/AffiliateModal';
import { ToastViewport } from './components/Toast';
import { HomePage } from './pages/HomePage';
import { CatalogPage } from './pages/CatalogPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { ComparePage } from './pages/ComparePage';
import { SellerPage } from './pages/SellerPage';
import { AffiliateDealsPage } from './pages/AffiliateDealsPage';
import { CustomerLoginPage } from './pages/CustomerLoginPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { SupportPage } from './pages/SupportPage';
import { Studio3DPage } from './pages/Studio3DPage';

function AppRouter() {
  const { route, t, products, selectedProductId } = useMarketplace();

  useEffect(() => {
    const selectedProduct =
      route === 'product' ? products.find((p) => p.id === selectedProductId) : null;
    const titles: Record<string, string> = {
      home: 'TabBazaar — New, Refurbished & Used Tablets in India (₹ INR)',
      all: `TabBazaar — ${t.catalog.allTitle} (₹ INR)`,
      new: `TabBazaar — ${t.catalog.newTitle} (₹ INR)`,
      refurbished: `TabBazaar — ${t.catalog.refurbishedTitle} (₹ INR)`,
      used: `TabBazaar — ${t.catalog.usedTitle} (₹ INR)`,
      product: selectedProduct ? `TabBazaar — ${selectedProduct.title}` : 'TabBazaar',
      compare: `TabBazaar — ${t.compare.title}`,
      seller: `TabBazaar — ${t.seller.title}`,
      affiliate: `TabBazaar — ${t.affiliate.title}`,
      login: `TabBazaar — ${t.login.title}`,
      admin: `TabBazaar — ${t.admin.title}`,
      support: `TabBazaar — ${t.support.title}`,
      studio3d: `TabBazaar — ${t.nav.studio3d}`,
    };
    document.title = titles[route] || 'TabBazaar';
  }, [route, t, products, selectedProductId]);

  switch (route) {
    case 'home':
      return <HomePage />;
    case 'all':
      return <CatalogPage />;
    case 'new':
      return <CatalogPage conditionLock="new" />;
    case 'refurbished':
      return <CatalogPage conditionLock="refurbished" />;
    case 'used':
      return <CatalogPage conditionLock="used" />;
    case 'product':
      return <ProductDetailPage />;
    case 'compare':
      return <ComparePage />;
    case 'seller':
      return <SellerPage />;
    case 'affiliate':
      return <AffiliateDealsPage />;
    case 'login':
      return <CustomerLoginPage />;
    case 'admin':
      return <AdminDashboardPage />;
    case 'support':
      return <SupportPage />;
    case 'studio3d':
      return <Studio3DPage />;
    default:
      return <HomePage />;
  }
}

export default function App() {
  return (
    <MarketplaceProvider>
      <Layout>
        <AppRouter />
      </Layout>
      <AffiliateModal />
      <ToastViewport />
    </MarketplaceProvider>
  );
}
