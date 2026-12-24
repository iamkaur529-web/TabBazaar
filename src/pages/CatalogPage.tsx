import { useEffect, useMemo, useState } from 'react';
import { SlidersHorizontal, RotateCcw } from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { ALL_BRANDS } from '../data/demoData';
import { ProductCard } from '../components/ProductCard';
import { formatINR } from '../utils/format';
import { TabletCondition } from '../types/marketplace';

interface CatalogPageProps {
  conditionLock?: TabletCondition;
}

const PRICE_PRESETS = [
  { en: 'Any', hi: 'कोई भी', value: 60000 },
  { en: 'Under ₹12,000', hi: '₹12,000 तक', value: 12000 },
  { en: 'Under ₹20,000', hi: '₹20,000 तक', value: 20000 },
  { en: 'Under ₹30,000', hi: '₹30,000 तक', value: 30000 },
  { en: 'Under ₹40,000', hi: '₹40,000 तक', value: 40000 },
];

export function CatalogPage({ conditionLock }: CatalogPageProps) {
  const { lang, t, products, searchQuery, setSearchQuery, brandFilterPreset, navigate } =
    useMarketplace();

  const [selectedBrand, setSelectedBrand] = useState<string>(brandFilterPreset || 'ALL');
  const [selectedCondition, setSelectedCondition] = useState<string>(conditionLock || 'ALL');
  const [maxPrice, setMaxPrice] = useState<number>(60000);
  const [sortBy, setSortBy] = useState<'featured' | 'low' | 'high' | 'newest'>('featured');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    setSelectedCondition(conditionLock || 'ALL');
  }, [conditionLock]);

  useEffect(() => {
    setSelectedBrand(brandFilterPreset || 'ALL');
  }, [brandFilterPreset]);

  const title = conditionLock
    ? conditionLock === 'new'
      ? t.catalog.newTitle
      : conditionLock === 'refurbished'
        ? t.catalog.refurbishedTitle
        : t.catalog.usedTitle
    : t.catalog.allTitle;

  const subtitle = conditionLock
    ? conditionLock === 'new'
      ? t.catalog.newSub
      : conditionLock === 'refurbished'
        ? t.catalog.refurbishedSub
        : t.catalog.usedSub
    : t.catalog.allSub;

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products
      .filter((p) => p.status === 'approved')
      .filter((p) => {
        if (selectedCondition !== 'ALL' && p.condition !== selectedCondition) return false;
        if (selectedBrand !== 'ALL' && p.brand !== selectedBrand) return false;
        if (p.priceINR > maxPrice) return false;
        if (q) {
          const hay =
            `${p.title} ${p.brand} ${p.model} ${p.condition} ${p.sellerCity} ${p.specs.processor} ${p.specs.storage}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'low') return a.priceINR - b.priceINR;
        if (sortBy === 'high') return b.priceINR - a.priceINR;
        if (sortBy === 'newest') return b.createdAt.localeCompare(a.createdAt);
        if (a.isSponsored !== b.isSponsored) return a.isSponsored ? -1 : 1;
        return Number(b.isFeatured) - Number(a.isFeatured);
      });
  }, [products, selectedCondition, selectedBrand, maxPrice, searchQuery, sortBy]);

  const handleReset = () => {
    setSelectedBrand('ALL');
    if (!conditionLock) setSelectedCondition('ALL');
    setMaxPrice(60000);
    setSortBy('featured');
    setSearchQuery('');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-semibold text-blue-700">DEMO · INR (₹)</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">{title}</h1>
          <p className="mt-1.5 text-sm text-slate-600">{subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span className="text-sm text-slate-600 tabular-nums">
            {filtered.length} {t.catalog.results}
          </span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            aria-label={t.catalog.sortBy}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800"
          >
            <option value="featured">{t.catalog.sortFeatured}</option>
            <option value="low">{t.catalog.sortLowHigh}</option>
            <option value="high">{t.catalog.sortHighLow}</option>
            <option value="newest">{t.catalog.sortNewest}</option>
          </select>
          <button
            type="button"
            onClick={() => setMobileFiltersOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800 lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            {t.catalog.filters}
          </button>
        </div>
      </div>

      {/* Condition navigation tabs */}
      <div className="mt-6 flex flex-wrap items-center gap-1 rounded-lg bg-slate-200/70 p-1 w-fit">
        {(
          [
            { id: 'all', label: t.nav.all, active: !conditionLock },
            { id: 'new', label: t.nav.new, active: conditionLock === 'new' },
            { id: 'refurbished', label: t.nav.refurbished, active: conditionLock === 'refurbished' },
            { id: 'used', label: t.nav.used, active: conditionLock === 'used' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => navigate(tab.id)}
            className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              tab.active
                ? 'bg-white text-blue-800 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Sidebar Filters */}
        <aside
          className={`lg:col-span-3 space-y-6 ${mobileFiltersOpen ? 'block' : 'hidden lg:block'}`}
        >
          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900">{t.catalog.filters}</h2>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:underline"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                {t.catalog.clearFilters}
              </button>
            </div>

            {/* Brand Filter */}
            <div>
              <p className="text-xs font-semibold text-slate-700">{t.catalog.brand}</p>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setSelectedBrand('ALL')}
                  className={`rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                    selectedBrand === 'ALL'
                      ? 'border-blue-700 bg-blue-700 text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {t.catalog.allBrands}
                </button>
                {ALL_BRANDS.map((brand) => (
                  <button
                    key={brand}
                    type="button"
                    onClick={() => setSelectedBrand(brand)}
                    className={`rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                      selectedBrand === brand
                        ? 'border-blue-700 bg-blue-700 text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {brand}
                  </button>
                ))}
              </div>
            </div>

            {/* Price Filter */}
            <div className="border-t border-slate-100 pt-5">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="price-range" className="font-semibold text-slate-700">
                  {t.catalog.priceRange}
                </label>
                <span className="font-semibold text-slate-900 tabular-nums">
                  {maxPrice >= 60000 ? t.catalog.anyPrice : formatINR(maxPrice)}
                </span>
              </div>
              <input
                id="price-range"
                type="range"
                min={8000}
                max={60000}
                step={2000}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="mt-3 w-full accent-blue-700"
              />
              <div className="mt-3 flex flex-wrap gap-1.5">
                {PRICE_PRESETS.map((preset) => (
                  <button
                    key={preset.value}
                    type="button"
                    onClick={() => setMaxPrice(preset.value)}
                    className={`rounded-md border px-2 py-1 text-[11px] font-medium tabular-nums transition-colors ${
                      maxPrice === preset.value
                        ? 'border-orange-600 bg-orange-50 text-orange-800'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {lang === 'hi' ? preset.hi : preset.en}
                  </button>
                ))}
              </div>
            </div>

            {/* Condition Filter when not locked */}
            {!conditionLock && (
              <div className="border-t border-slate-100 pt-5">
                <p className="text-xs font-semibold text-slate-700">{t.catalog.condition}</p>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {(['ALL', 'new', 'refurbished', 'used'] as const).map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setSelectedCondition(c)}
                      className={`rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                        selectedCondition === c
                          ? 'border-blue-700 bg-blue-50 text-blue-800'
                          : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {c === 'ALL' ? t.nav.all : t.conditionLabels[c]}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          {filtered.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-12 text-center">
              <h2 className="text-lg font-semibold text-slate-900">{t.catalog.emptyTitle}</h2>
              <p className="mt-2 text-sm text-slate-600">{t.catalog.emptySub}</p>
              <button
                type="button"
                onClick={handleReset}
                className="mt-5 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
              >
                {t.catalog.clearFilters}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {filtered.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
