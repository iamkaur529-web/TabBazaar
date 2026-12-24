import { useState } from 'react';
import { ExternalLink, ShieldCheck } from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { ALL_BRANDS } from '../data/demoData';
import { formatINR } from '../utils/format';
import { TabletImage } from '../components/TabletImage';

export function AffiliateDealsPage() {
  const { lang, t, products, navigate, openAffiliatePreview } = useMarketplace();
  const [brandFilter, setBrandFilter] = useState<string>('ALL');

  const affiliateItems = products
    .filter((p) => p.status === 'approved' && Boolean(p.affiliateUrl))
    .filter((p) => brandFilter === 'ALL' || p.brand === brandFilter);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      <div className="border-b border-slate-200 pb-6">
        <p className="text-xs font-semibold text-orange-700">DEMO · Affiliate Transparency</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
          {t.affiliate.title}
        </h1>
        <p className="mt-1.5 max-w-3xl text-sm text-slate-600">{t.affiliate.sub}</p>
      </div>

      <div className="flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-950">
        <ShieldCheck className="h-5 w-5 shrink-0 text-blue-700 mt-0.5" aria-hidden="true" />
        <div>
          <p className="font-semibold">{t.affiliate.disclosureTitle}</p>
          <p className="mt-0.5 text-xs leading-relaxed text-blue-900">
            {t.affiliate.disclosureBody}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setBrandFilter('ALL')}
          className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${
            brandFilter === 'ALL'
              ? 'border-blue-700 bg-blue-700 text-white'
              : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
          }`}
        >
          {t.catalog.allBrands}
        </button>
        {ALL_BRANDS.map((b) => (
          <button
            key={b}
            type="button"
            onClick={() => setBrandFilter(b)}
            className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${
              brandFilter === b
                ? 'border-blue-700 bg-blue-700 text-white'
                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            {b}
          </button>
        ))}
      </div>

      {affiliateItems.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-600">
          {t.catalog.emptyTitle}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {affiliateItems.map((product) => (
            <article
              key={product.id}
              className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white"
            >
              <button
                type="button"
                onClick={() => navigate('product', { productId: product.id })}
                className="block w-full text-left"
              >
                <TabletImage product={product} className="aspect-[4/3]" />
              </button>
              <div className="flex flex-1 flex-col p-5">
                <p className="text-xs text-slate-500">
                  {product.isSponsored ? (
                    <span className="font-semibold text-orange-700">{t.card.sponsored} · </span>
                  ) : null}
                  {t.conditionLabels[product.condition]} · DEMO
                </p>
                <h2 className="mt-1.5 text-base font-semibold text-slate-900">
                  <button
                    type="button"
                    onClick={() => navigate('product', { productId: product.id })}
                    className="text-left hover:text-blue-700"
                  >
                    {product.title}
                  </button>
                </h2>
                <p className="mt-2 text-lg font-bold text-slate-900 tabular-nums">
                  {formatINR(product.priceINR)}
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  {t.affiliate.partnerLabel}: {product.affiliatePartner}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {lang === 'hi' ? product.commissionNoteHi : product.commissionNoteEn}
                </p>
                <div className="mt-auto pt-4 flex gap-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => openAffiliatePreview(product)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-orange-600 px-3.5 py-2.5 text-xs font-semibold text-white hover:bg-orange-700"
                  >
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    {t.affiliate.previewBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('product', { productId: product.id })}
                    className="rounded-lg border border-slate-300 px-3 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Specs
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
