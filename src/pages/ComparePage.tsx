import { useState } from 'react';
import { Trash2, ExternalLink } from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { formatINR } from '../utils/format';
import { TabletImage } from '../components/TabletImage';
import { TabletProduct } from '../types/marketplace';

export function ComparePage() {
  const {
    lang,
    t,
    products,
    compareIds,
    setCompareSlot,
    clearCompare,
    navigate,
    openAffiliatePreview,
  } = useMarketplace();

  const [highlightDiff, setHighlightDiff] = useState(true);

  const approved = products.filter((p) => p.status === 'approved');
  const selected: (TabletProduct | null)[] = [0, 1, 2].map((i) =>
    compareIds[i] ? approved.find((p) => p.id === compareIds[i]) || null : null
  );
  const activeItems = selected.filter((p): p is TabletProduct => p !== null);

  const specDefinitions: {
    label: string;
    render: (p: TabletProduct) => string;
  }[] = [
    { label: t.compare.rowPrice, render: (p) => formatINR(p.priceINR) },
    { label: t.compare.rowBrand, render: (p) => p.brand },
    { label: t.compare.rowCondition, render: (p) => t.conditionLabels[p.condition] },
    { label: t.compare.rowGrade, render: (p) => p.conditionGrade },
    {
      label: t.compare.rowWarranty,
      render: (p) => (lang === 'hi' ? p.warrantyHi : p.warrantyEn),
    },
    { label: t.pdp.specDisplay, render: (p) => p.specs.display },
    { label: t.pdp.specProcessor, render: (p) => p.specs.processor },
    { label: t.pdp.specRam, render: (p) => p.specs.ram },
    { label: t.pdp.specStorage, render: (p) => p.specs.storage },
    { label: t.pdp.specBattery, render: (p) => p.specs.battery },
    { label: t.pdp.specCamera, render: (p) => p.specs.camera },
    { label: t.pdp.specOs, render: (p) => p.specs.os },
    { label: t.pdp.specConnectivity, render: (p) => p.specs.connectivity },
    { label: t.pdp.specWeight, render: (p) => p.specs.weight },
    { label: t.compare.rowSeller, render: (p) => `${p.sellerName} (${p.sellerCity})` },
    {
      label: t.compare.rowListingType,
      render: (p) => (p.isSponsored ? t.compare.sponsoredText : t.compare.organicText),
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold text-blue-700">DEMO · INR (₹)</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
            {t.compare.title}
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">{t.compare.sub}</p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={highlightDiff}
              onChange={(e) => setHighlightDiff(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 accent-blue-700"
            />
            {t.compare.highlightDiff}
          </label>
          {activeItems.length > 0 && (
            <button
              type="button"
              onClick={clearCompare}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              {t.compare.clearAll}
            </button>
          )}
        </div>
      </div>

      {/* Selector Slots */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {[0, 1, 2].map((slotIndex) => {
          const item = selected[slotIndex];
          return (
            <div
              key={slotIndex}
              className="rounded-xl border border-slate-200 bg-white p-4 space-y-3"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-600">
                  {t.compare.slotLabel} {slotIndex + 1}
                </span>
                {item && (
                  <button
                    type="button"
                    onClick={() => setCompareSlot(slotIndex, null)}
                    className="text-orange-700 hover:underline font-medium"
                  >
                    {t.compare.remove}
                  </button>
                )}
              </div>

              <select
                value={item?.id || ''}
                onChange={(e) => setCompareSlot(slotIndex, e.target.value || null)}
                aria-label={`${t.compare.slotLabel} ${slotIndex + 1}`}
                className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900"
              >
                <option value="">{t.compare.chooseTablet}</option>
                {approved.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title} — {formatINR(p.priceINR)}
                  </option>
                ))}
              </select>

              {item && (
                <div className="pt-1 space-y-2">
                  <button
                    type="button"
                    onClick={() => navigate('product', { productId: item.id })}
                    className="block w-full overflow-hidden rounded-lg"
                  >
                    <TabletImage product={item} className="aspect-[16/10]" />
                  </button>
                  <p className="text-sm font-semibold text-slate-900 line-clamp-2">{item.title}</p>
                  <p className="text-base font-bold text-blue-800 tabular-nums">
                    {formatINR(item.priceINR)}
                  </p>
                  <div className="flex gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => navigate('product', { productId: item.id })}
                      className="flex-1 rounded-lg bg-blue-700 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                    >
                      {t.card.viewDetails}
                    </button>
                    {item.affiliateUrl && (
                      <button
                        type="button"
                        onClick={() => openAffiliatePreview(item)}
                        aria-label={t.pdp.affiliateBtn}
                        className="rounded-lg border border-orange-300 bg-orange-50 px-3 py-2 text-orange-700 hover:bg-orange-100"
                      >
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Specification Comparison Table */}
      {activeItems.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center">
          <h2 className="text-lg font-semibold text-slate-900">{t.compare.emptyTitle}</h2>
          <p className="mt-2 text-sm text-slate-600">{t.compare.emptySub}</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                <th className="w-48 px-5 py-3.5 text-xs font-semibold text-slate-600">
                  Specification
                </th>
                {activeItems.map((item) => (
                  <th key={item.id} className="px-5 py-3.5 font-semibold text-slate-900">
                    {item.brand} {item.model}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {specDefinitions.map((row) => {
                const values = activeItems.map((item) => row.render(item));
                const isDifferent =
                  activeItems.length > 1 && new Set(values.map((v) => v.toLowerCase())).size > 1;
                return (
                  <tr
                    key={row.label}
                    className={highlightDiff && isDifferent ? 'bg-blue-50/50' : 'bg-white'}
                  >
                    <td className="px-5 py-3.5 text-xs font-semibold text-slate-600">
                      {row.label}
                    </td>
                    {values.map((val, idx) => (
                      <td
                        key={`${activeItems[idx].id}-${row.label}`}
                        className={`px-5 py-3.5 tabular-nums ${
                          row.label === t.compare.rowPrice
                            ? 'font-bold text-slate-900'
                            : 'text-slate-800'
                        }`}
                      >
                        {val}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
