import React, { useEffect, useState } from 'react';
import { RotateCcw, Check, X, Trash2 } from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { formatDateShort, formatINR } from '../utils/format';

export function AdminDashboardPage() {
  const {
    lang,
    t,
    products,
    sellers,
    enquiries,
    tickets,
    affiliateClicks,
    fees,
    updateProductStatus,
    toggleProductSponsored,
    deleteProduct,
    toggleSellerVerified,
    resolveEnquiry,
    resolveTicket,
    updateFees,
    resetDemoData,
  } = useMarketplace();

  const [tab, setTab] = useState<'overview' | 'listings' | 'sellers' | 'enquiries' | 'fees'>(
    'overview'
  );
  const [draftFees, setDraftFees] = useState(fees);

  useEffect(() => {
    setDraftFees(fees);
  }, [fees]);

  const approvedCount = products.filter((p) => p.status === 'approved').length;
  const pendingCount = products.filter((p) => p.status === 'pending').length;
  const openEnquiryCount =
    enquiries.filter((e) => e.status === 'open').length +
    tickets.filter((tk) => tk.status === 'open').length;

  const handleSaveFees = (e: React.FormEvent) => {
    e.preventDefault();
    updateFees(draftFees);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold text-blue-700">DEMO · Marketplace Administration</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">{t.admin.title}</h1>
          <p className="mt-1.5 max-w-3xl text-sm text-slate-600">{t.admin.sub}</p>
        </div>
        <button
          type="button"
          onClick={resetDemoData}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          {t.admin.resetDemo}
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
        {[
          { label: t.admin.kpiApproved, value: approvedCount },
          { label: t.admin.kpiPending, value: pendingCount },
          { label: t.admin.kpiSellers, value: sellers.length },
          { label: t.admin.kpiEnquiries, value: openEnquiryCount },
          { label: t.admin.kpiAffiliate, value: affiliateClicks.length },
        ].map((kpi) => (
          <div key={kpi.label} className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs text-slate-500">{kpi.label}</p>
            <p className="mt-1.5 text-2xl font-bold text-slate-900 tabular-nums">{kpi.value}</p>
          </div>
        ))}
      </div>

      {/* Section Tabs */}
      <div className="flex flex-wrap gap-1 rounded-lg bg-slate-200/70 p-1 w-fit">
        {(
          [
            { id: 'overview', label: t.admin.tabOverview },
            { id: 'listings', label: `${t.admin.tabListings} (${pendingCount})` },
            { id: 'sellers', label: t.admin.tabSellers },
            { id: 'enquiries', label: t.admin.tabEnquiries },
            { id: 'fees', label: t.admin.tabFees },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              tab === item.id
                ? 'bg-white text-blue-800 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-base font-bold text-slate-900">{t.admin.kpiPending}</h2>
            {products.filter((p) => p.status === 'pending').length === 0 ? (
              <p className="mt-3 text-sm text-slate-600">No pending submissions.</p>
            ) : (
              <ul className="mt-4 divide-y divide-slate-100">
                {products
                  .filter((p) => p.status === 'pending')
                  .map((p) => (
                    <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{p.title}</p>
                        <p className="text-xs text-slate-500 tabular-nums">
                          {formatINR(p.priceINR)} · {p.sellerName}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => updateProductStatus(p.id, 'approved')}
                          className="rounded-md bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-800"
                        >
                          {t.admin.approve}
                        </button>
                        <button
                          type="button"
                          onClick={() => updateProductStatus(p.id, 'rejected')}
                          className="rounded-md border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          {t.admin.reject}
                        </button>
                      </div>
                    </li>
                  ))}
              </ul>
            )}
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-base font-bold text-slate-900">{t.admin.recentClicks}</h2>
            {affiliateClicks.length === 0 ? (
              <p className="mt-3 text-sm text-slate-600">{t.admin.noClicks}</p>
            ) : (
              <ul className="mt-4 divide-y divide-slate-100 text-sm">
                {affiliateClicks.slice(0, 8).map((c) => (
                  <li key={c.id} className="flex items-center justify-between gap-3 py-2.5">
                    <div className="min-w-0">
                      <p className="font-medium text-slate-900 truncate">{c.productTitle}</p>
                      <p className="text-xs text-slate-500">{c.partner}</p>
                    </div>
                    <span className="text-xs text-slate-500 shrink-0 tabular-nums">
                      {formatDateShort(c.clickedAt, lang)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}

      {tab === 'listings' && (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full min-w-[780px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-600">
              <tr>
                <th className="px-4 py-3 font-semibold">Tablet</th>
                <th className="px-4 py-3 font-semibold">Condition</th>
                <th className="px-4 py-3 font-semibold">Price (₹)</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Sponsored</th>
                <th className="px-4 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {products.map((p) => (
                <tr key={p.id}>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-900">{p.title}</p>
                    <p className="text-xs text-slate-500">
                      {p.id} · {p.sellerName}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-slate-700">{t.conditionLabels[p.condition]}</td>
                  <td className="px-4 py-3 font-semibold text-slate-900 tabular-nums">
                    {formatINR(p.priceINR)}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`text-xs font-semibold capitalize ${
                        p.status === 'approved'
                          ? 'text-blue-700'
                          : p.status === 'pending'
                            ? 'text-orange-700'
                            : 'text-slate-500'
                      }`}
                    >
                      {p.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleProductSponsored(p.id)}
                      className={`rounded-md border px-2.5 py-1 text-xs font-medium ${
                        p.isSponsored
                          ? 'border-orange-400 bg-orange-50 text-orange-800'
                          : 'border-slate-300 bg-white text-slate-600'
                      }`}
                    >
                      {p.isSponsored ? t.card.sponsored : 'Off'}
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1.5">
                      {p.status !== 'approved' && (
                        <button
                          type="button"
                          onClick={() => updateProductStatus(p.id, 'approved')}
                          aria-label={t.admin.approve}
                          className="rounded-md bg-blue-700 p-1.5 text-white hover:bg-blue-800"
                        >
                          <Check className="h-3.5 w-3.5" />
                        </button>
                      )}
                      {p.status !== 'rejected' && (
                        <button
                          type="button"
                          onClick={() => updateProductStatus(p.id, 'rejected')}
                          aria-label={t.admin.reject}
                          className="rounded-md border border-slate-300 p-1.5 text-slate-700 hover:bg-slate-50"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => deleteProduct(p.id)}
                        aria-label={t.admin.delete}
                        className="rounded-md border border-slate-300 p-1.5 text-slate-600 hover:border-orange-400 hover:text-orange-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'sellers' && (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-600">
              <tr>
                <th className="px-4 py-3 font-semibold">Business</th>
                <th className="px-4 py-3 font-semibold">Type</th>
                <th className="px-4 py-3 font-semibold">Location</th>
                <th className="px-4 py-3 font-semibold">Verification</th>
                <th className="px-4 py-3 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sellers.map((s) => (
                <tr key={s.id}>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-900">{s.businessName}</p>
                    <p className="text-xs text-slate-500">
                      {s.ownerName} · {s.email}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-slate-700">{s.sellerType}</td>
                  <td className="px-4 py-3 text-slate-700">
                    {s.city}, {s.state}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`text-xs font-semibold ${
                        s.verified ? 'text-blue-700' : 'text-orange-700'
                      }`}
                    >
                      {s.verified ? 'Verified (DEMO)' : 'Unverified'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => toggleSellerVerified(s.id)}
                      className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                    >
                      {s.verified ? t.admin.unverifySeller : t.admin.verifySeller}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'enquiries' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-base font-bold text-slate-900">Product Enquiries ({enquiries.length})</h2>
            <ul className="mt-4 divide-y divide-slate-100">
              {enquiries.map((enq) => (
                <li key={enq.id} className="py-3.5 space-y-1 text-sm">
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-semibold text-slate-900">{enq.productTitle}</span>
                    <button
                      type="button"
                      onClick={() => resolveEnquiry(enq.id)}
                      className="text-xs font-semibold text-blue-700 hover:underline shrink-0"
                    >
                      {enq.status === 'open' ? t.admin.resolve : 'Reopen'}
                    </button>
                  </div>
                  <p className="text-slate-700">{enq.message}</p>
                  <p className="text-xs text-slate-500">
                    {enq.customerName} · {enq.phone} · {enq.status}
                  </p>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-base font-bold text-slate-900">Support Tickets ({tickets.length})</h2>
            <ul className="mt-4 divide-y divide-slate-100">
              {tickets.map((tk) => (
                <li key={tk.id} className="py-3.5 space-y-1 text-sm">
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-semibold text-slate-900">{tk.topic}</span>
                    <button
                      type="button"
                      onClick={() => resolveTicket(tk.id)}
                      className="text-xs font-semibold text-blue-700 hover:underline shrink-0"
                    >
                      {tk.status === 'open' ? t.admin.resolve : 'Reopen'}
                    </button>
                  </div>
                  <p className="text-slate-700">{tk.message}</p>
                  <p className="text-xs text-slate-500">
                    {tk.name} · {tk.email} · {tk.status}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        </div>
      )}

      {tab === 'fees' && (
        <section className="max-w-2xl rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-bold text-slate-900">{t.admin.feesHeading}</h2>
          <p className="mt-1.5 rounded-lg border border-orange-200 bg-orange-50 p-3 text-xs text-orange-900">
            {t.admin.feesWarning}
          </p>

          <form onSubmit={handleSaveFees} className="mt-5 space-y-4">
            <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={draftFees.feesEnabled}
                onChange={(e) =>
                  setDraftFees((prev) => ({ ...prev, feesEnabled: e.target.checked }))
                }
                className="h-4 w-4 rounded border-slate-300 accent-blue-700"
              />
              {t.admin.enableFees}
            </label>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {t.seller.listingFee} (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  value={draftFees.listingFeeINR}
                  onChange={(e) =>
                    setDraftFees((prev) => ({ ...prev, listingFeeINR: Number(e.target.value) }))
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {t.seller.commissionFee} (%)
                </label>
                <input
                  type="number"
                  min={0}
                  max={25}
                  step={0.5}
                  value={draftFees.commissionPercent}
                  onChange={(e) =>
                    setDraftFees((prev) => ({ ...prev, commissionPercent: Number(e.target.value) }))
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {t.seller.sponsoredFee} (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  value={draftFees.sponsoredFeeINR}
                  onChange={(e) =>
                    setDraftFees((prev) => ({ ...prev, sponsoredFeeINR: Number(e.target.value) }))
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm tabular-nums"
                />
              </div>
            </div>

            <button
              type="submit"
              className="rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
            >
              {t.admin.saveFees}
            </button>
          </form>
        </section>
      )}
    </div>
  );
}
