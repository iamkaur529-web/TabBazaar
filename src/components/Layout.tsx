import React, { useState } from 'react';
import { Menu, X, Search, Heart, Globe } from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { PageRoute } from '../types/marketplace';

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const {
    t,
    route,
    navigate,
    toggleLanguage,
    searchQuery,
    setSearchQuery,
    wishlistIds,
    compareIds,
    user,
  } = useMarketplace();

  const [bannerOpen, setBannerOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const primaryNav: { id: PageRoute; label: string }[] = [
    { id: 'all', label: t.nav.all },
    { id: 'new', label: t.nav.new },
    { id: 'refurbished', label: t.nav.refurbished },
    { id: 'used', label: t.nav.used },
    { id: 'compare', label: compareIds.length > 0 ? `${t.nav.compare} (${compareIds.length})` : t.nav.compare },
  ];

  const secondaryNav: { id: PageRoute; label: string }[] = [
    { id: 'studio3d', label: t.nav.studio3d },
    { id: 'affiliate', label: t.nav.affiliate },
    { id: 'seller', label: t.nav.seller },
    { id: 'admin', label: t.nav.admin },
    { id: 'support', label: t.nav.support },
  ];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!['all', 'new', 'refurbished', 'used'].includes(route)) {
      navigate('all');
    }
  };

  const handleNav = (target: PageRoute) => {
    setMobileMenuOpen(false);
    navigate(target);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Slim dismissible top demo notice bar (<= 36px, non-sticky so mobile sticky height stays minimal) */}
      {bannerOpen && (
        <div className="bg-slate-900 text-slate-100">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-1.5 sm:px-6 lg:px-8 text-xs">
            <p className="truncate">{t.demoBanner}</p>
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={toggleLanguage}
                className="inline-flex items-center gap-1 font-semibold text-orange-300 hover:text-orange-200 whitespace-nowrap"
              >
                <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                {t.langSwitch}
              </button>
              <button
                type="button"
                onClick={() => setBannerOpen(false)}
                aria-label="Dismiss demo notice"
                className="text-slate-400 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Strict 3-zone sticky top bar: Brand — 5 single-line nav links — 1 primary action */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => handleNav('home')}
            className="text-xl font-bold tracking-tight text-blue-800 whitespace-nowrap shrink-0"
          >
            Tab<span className="text-orange-600">Bazaar</span>
          </button>

          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            {primaryNav.map((item) => {
              const active = route === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`whitespace-nowrap shrink-0 border-b-2 py-1 transition-colors ${
                    active
                      ? 'border-blue-700 text-blue-800 font-semibold'
                      : 'border-transparent hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => handleNav('login')}
              className="hidden md:inline-flex items-center justify-center rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-800 whitespace-nowrap shrink-0"
            >
              {user ? user.name.split(' ')[0] : t.nav.login}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 md:hidden"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile menu drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden">
            <div className="flex flex-col gap-1">
              {[{ id: 'home' as PageRoute, label: t.nav.home }, ...primaryNav, ...secondaryNav].map(
                (item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNav(item.id)}
                    className={`rounded-lg px-3 py-2.5 text-left text-sm font-medium ${
                      route === item.id
                        ? 'bg-blue-50 text-blue-800 font-semibold'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {item.label}
                  </button>
                )
              )}
              <div className="my-2 border-t border-slate-200" />
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => handleNav('login')}
                  className="flex-1 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white"
                >
                  {user ? `${t.nav.account} (${user.name.split(' ')[0]})` : t.nav.login}
                </button>
                <button
                  type="button"
                  onClick={toggleLanguage}
                  className="rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm font-medium text-slate-700"
                >
                  {t.langSwitch}
                </button>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Non-sticky search & marketplace utility bar inside main content layer */}
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-2.5 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <form onSubmit={handleSearchSubmit} className="relative flex-1 max-w-md">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (e.target.value.trim() && !['all', 'new', 'refurbished', 'used'].includes(route)) {
                  navigate('all');
                }
              }}
              placeholder={t.searchPlaceholder}
              className="w-full rounded-lg border border-slate-300 bg-slate-50 py-1.5 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-500 focus:border-blue-600 focus:bg-white"
            />
          </form>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-slate-600">
            {secondaryNav.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`whitespace-nowrap shrink-0 transition-colors ${
                  route === item.id ? 'font-semibold text-blue-700' : 'hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            ))}

            <button
              type="button"
              onClick={() => handleNav('login')}
              className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 text-slate-700 hover:text-orange-600 transition-colors"
            >
              <Heart className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {t.nav.wishlist} ({wishlistIds.length})
              </span>
            </button>

            {!bannerOpen && (
              <button
                type="button"
                onClick={toggleLanguage}
                className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 font-semibold text-blue-700 hover:text-blue-900"
              >
                <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                {t.langSwitch}
              </button>
            )}
          </div>
        </div>
      </div>

      <main className="flex-1">{children}</main>

      <footer className="mt-16 border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
            <div className="md:col-span-1">
              <button
                type="button"
                onClick={() => handleNav('home')}
                className="text-xl font-bold tracking-tight text-blue-800"
              >
                Tab<span className="text-orange-600">Bazaar</span>
              </button>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">{t.footer.about}</p>
              <button
                type="button"
                onClick={toggleLanguage}
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                {t.langSwitch}
              </button>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-slate-900">{t.footer.categories}</h3>
              <ul className="mt-3 space-y-2 text-sm text-slate-600">
                <li>
                  <button type="button" onClick={() => handleNav('all')} className="hover:text-blue-700">
                    {t.nav.all}
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => handleNav('new')} className="hover:text-blue-700">
                    {t.nav.new}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleNav('refurbished')}
                    className="hover:text-blue-700"
                  >
                    {t.nav.refurbished}
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => handleNav('used')} className="hover:text-blue-700">
                    {t.nav.used}
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-slate-900">{t.footer.marketplace}</h3>
              <ul className="mt-3 space-y-2 text-sm text-slate-600">
                <li>
                  <button type="button" onClick={() => handleNav('compare')} className="hover:text-blue-700">
                    {t.nav.compare}
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => handleNav('affiliate')} className="hover:text-blue-700">
                    {t.nav.affiliate}
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => handleNav('seller')} className="hover:text-blue-700">
                    {t.nav.seller}
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => handleNav('login')} className="hover:text-blue-700">
                    {t.nav.login}
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-slate-900">{t.footer.transparency}</h3>
              <ul className="mt-3 space-y-2 text-sm text-slate-600">
                <li>
                  <button type="button" onClick={() => handleNav('admin')} className="hover:text-blue-700">
                    {t.nav.admin}
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => handleNav('support')} className="hover:text-blue-700">
                    {t.nav.support}
                  </button>
                </li>
              </ul>
              <p className="mt-4 text-xs leading-relaxed text-slate-500">{t.footer.notice}</p>
            </div>
          </div>

          <div className="mt-10 flex flex-col gap-2 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
            <span>© 2026 {t.footer.rights}</span>
            <span>INR (₹) · English & हिंदी</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
