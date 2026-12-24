import { ArrowRight, ShieldCheck, IndianRupee, Layers, BadgeInfo } from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { ALL_BRANDS, HERO_IMAGE } from '../data/demoData';
import { ProductCard } from '../components/ProductCard';
import { formatINR } from '../utils/format';

export function HomePage() {
  const { lang, t, products, navigate } = useMarketplace();

  const approvedProducts = products.filter((p) => p.status === 'approved');
  const featuredProducts = approvedProducts.filter((p) => p.isFeatured).slice(0, 6);

  const countByCondition = (cond: 'new' | 'refurbished' | 'used') =>
    approvedProducts.filter((p) => p.condition === cond);

  const lowestPrice = (cond: 'new' | 'refurbished' | 'used') => {
    const list = countByCondition(cond);
    if (list.length === 0) return null;
    return Math.min(...list.map((p) => p.priceINR));
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-16">
      {/* Section 1: Storefront Split Hero + 4-column commitment strip below */}
      <section>
        <div className="grid grid-cols-1 items-stretch overflow-hidden rounded-2xl border border-slate-200 bg-white lg:grid-cols-12">
          <div className="flex flex-col justify-center p-7 sm:p-10 lg:col-span-6 lg:p-12">
            <p className="text-xs font-semibold tracking-wide text-blue-700">{t.hero.kicker}</p>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-[2.6rem] lg:leading-[1.15] headline-balance">
              {t.hero.title}
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600">
              {t.hero.subtitle}
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => navigate('all')}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-800 whitespace-nowrap"
              >
                {t.hero.primaryCta}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => navigate('compare')}
                className="inline-flex items-center gap-1.5 border-b border-orange-500 pb-0.5 text-sm font-semibold text-orange-700 hover:text-orange-800 whitespace-nowrap"
              >
                {t.hero.secondaryCta}
              </button>
              <button
                type="button"
                onClick={() => navigate('studio3d')}
                className="inline-flex items-center gap-1.5 border-b border-blue-500 pb-0.5 text-sm font-semibold text-blue-700 hover:text-blue-900 whitespace-nowrap"
              >
                {t.nav.studio3d}
              </button>
            </div>
          </div>

          <div className="relative min-h-[240px] bg-slate-100 lg:col-span-6 lg:min-h-[380px]">
            <img
              src={HERO_IMAGE}
              alt="Modern Android tablets and stylus on a clean desk"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          <div className="flex items-start gap-3">
            <IndianRupee className="h-5 w-5 shrink-0 text-blue-700 mt-0.5" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-slate-900">{t.hero.trust1Title}</p>
              <p className="mt-0.5 text-xs text-slate-600">{t.hero.trust1Sub}</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <BadgeInfo className="h-5 w-5 shrink-0 text-orange-600 mt-0.5" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-slate-900">{t.hero.trust2Title}</p>
              <p className="mt-0.5 text-xs text-slate-600">{t.hero.trust2Sub}</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Layers className="h-5 w-5 shrink-0 text-blue-700 mt-0.5" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-slate-900">{t.hero.trust3Title}</p>
              <p className="mt-0.5 text-xs text-slate-600">{t.hero.trust3Sub}</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <ShieldCheck className="h-5 w-5 shrink-0 text-slate-700 mt-0.5" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-slate-900">{t.hero.trust4Title}</p>
              <p className="mt-0.5 text-xs text-slate-600">{t.hero.trust4Sub}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Featured Tablets 3-column grid */}
      <section>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between border-b border-slate-200 pb-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              {t.home.featuredTitle}
            </h2>
            <p className="mt-1 text-sm text-slate-600">{t.home.featuredSub}</p>
          </div>
          <button
            type="button"
            onClick={() => navigate('all')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-blue-900 whitespace-nowrap shrink-0"
          >
            {t.home.viewAll}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Section 3: Shop by Condition + Brands */}
      <section className="space-y-8">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            {t.home.conditionsTitle}
          </h2>
          <p className="mt-1 text-sm text-slate-600">{t.home.conditionsSub}</p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {(
            [
              {
                route: 'new' as const,
                title: t.home.newCardTitle,
                sub: t.home.newCardSub,
                cond: 'new' as const,
                accent: 'text-blue-700',
              },
              {
                route: 'refurbished' as const,
                title: t.home.refurbCardTitle,
                sub: t.home.refurbCardSub,
                cond: 'refurbished' as const,
                accent: 'text-orange-700',
              },
              {
                route: 'used' as const,
                title: t.home.usedCardTitle,
                sub: t.home.usedCardSub,
                cond: 'used' as const,
                accent: 'text-slate-800',
              },
            ] as const
          ).map((item) => {
            const items = countByCondition(item.cond);
            const minPrice = lowestPrice(item.cond);
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => navigate(item.route)}
                className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 text-left transition-all hover:border-blue-300 hover:shadow-sm"
              >
                <div>
                  <p className="text-xs font-medium text-slate-500 tabular-nums">
                    {lang === 'hi'
                      ? `${items.length} DEMO लिस्टिंग`
                      : `${items.length} DEMO listings`}
                    {minPrice !== null
                      ? lang === 'hi'
                        ? ` · ${formatINR(minPrice)} से`
                        : ` · From ${formatINR(minPrice)}`
                      : ''}
                  </p>
                  <h3 className={`mt-2 text-lg font-bold ${item.accent}`}>{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.sub}</p>
                </div>
                <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 group-hover:translate-x-0.5 transition-transform">
                  {t.card.viewDetails}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </button>
            );
          })}
        </div>

        <div className="pt-2">
          <h3 className="text-sm font-semibold text-slate-900">{t.home.brandsTitle}</h3>
          <div className="mt-3 flex flex-wrap gap-2">
            {ALL_BRANDS.map((brand) => (
              <button
                key={brand}
                type="button"
                onClick={() => navigate('all', { brand })}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 transition-colors hover:border-blue-600 hover:bg-blue-50 hover:text-blue-800"
              >
                {brand}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Section 4: Transparent Marketplace Business Model */}
      <section className="rounded-2xl border border-slate-200 bg-white p-7 sm:p-10">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">{t.home.modelTitle}</h2>
          <p className="mt-1.5 text-sm text-slate-600">{t.home.modelSub}</p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-3">
          <div>
            <p className="font-mono text-xs font-medium text-blue-700">01.</p>
            <h3 className="mt-2 text-base font-semibold text-slate-900">{t.home.model1Title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{t.home.model1Sub}</p>
            <button
              type="button"
              onClick={() => navigate('affiliate')}
              className="mt-3 text-sm font-semibold text-orange-700 hover:underline"
            >
              {t.nav.affiliate}
            </button>
          </div>
          <div>
            <p className="font-mono text-xs font-medium text-blue-700">02.</p>
            <h3 className="mt-2 text-base font-semibold text-slate-900">{t.home.model2Title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{t.home.model2Sub}</p>
            <button
              type="button"
              onClick={() => navigate('seller')}
              className="mt-3 text-sm font-semibold text-blue-700 hover:underline"
            >
              {t.nav.seller}
            </button>
          </div>
          <div>
            <p className="font-mono text-xs font-medium text-blue-700">03.</p>
            <h3 className="mt-2 text-base font-semibold text-slate-900">{t.home.model3Title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{t.home.model3Sub}</p>
            <button
              type="button"
              onClick={() => navigate('support')}
              className="mt-3 text-sm font-semibold text-blue-700 hover:underline"
            >
              {t.nav.support}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
