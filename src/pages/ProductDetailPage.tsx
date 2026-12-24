import React, { useState } from 'react';
import {
  ArrowLeft,
  Heart,
  ArrowLeftRight,
  ExternalLink,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  Box,
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { formatINR } from '../utils/format';
import { TabletImage } from '../components/TabletImage';
import { TabletStudio3D } from '../components/TabletStudio3D';

export function ProductDetailPage() {
  const {
    lang,
    t,
    products,
    selectedProductId,
    navigate,
    wishlistIds,
    compareIds,
    toggleWishlist,
    toggleCompare,
    openAffiliatePreview,
    addEnquiry,
    user,
  } = useMarketplace();

  const product = products.find((p) => p.id === selectedProductId) || products[0];

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [email, setEmail] = useState(user?.email || '');
  const [city, setCity] = useState(user?.city || '');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [viewMode, setViewMode] = useState<'photo' | '3d'>('photo');

  if (!product) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <p className="text-slate-600">Tablet not found.</p>
        <button
          type="button"
          onClick={() => navigate('all')}
          className="mt-4 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white"
        >
          {t.pdp.backToCatalog}
        </button>
      </div>
    );
  }

  const isWishlisted = wishlistIds.includes(product.id);
  const isCompared = compareIds.includes(product.id);

  const handleEnquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !message.trim()) return;
    addEnquiry({
      productId: product.id,
      productTitle: product.title,
      customerName: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      city: city.trim(),
      message: message.trim(),
    });
    setMessage('');
    setSubmitted(true);
  };

  const specRows = [
    { label: t.pdp.specDisplay, value: product.specs.display },
    { label: t.pdp.specProcessor, value: product.specs.processor },
    { label: t.pdp.specRam, value: product.specs.ram },
    { label: t.pdp.specStorage, value: product.specs.storage },
    { label: t.pdp.specBattery, value: product.specs.battery },
    { label: t.pdp.specCamera, value: product.specs.camera },
    { label: t.pdp.specOs, value: product.specs.os },
    { label: t.pdp.specConnectivity, value: product.specs.connectivity },
    { label: t.pdp.specWeight, value: product.specs.weight },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <button
        type="button"
        onClick={() => navigate(product.condition)}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-blue-700"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        {t.pdp.backToCatalog}
      </button>

      <div className="mt-6 grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Left column: image & condition notes */}
        <div className="lg:col-span-6 space-y-6">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white lg:sticky lg:top-20">
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-2.5 bg-slate-50/70">
              <div className="flex items-center gap-1 rounded-lg bg-slate-200/70 p-0.5">
                <button
                  type="button"
                  onClick={() => setViewMode('photo')}
                  className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
                    viewMode === 'photo'
                      ? 'bg-white text-blue-800 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {lang === 'hi' ? 'फ़ोटो' : 'Photo'}
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('3d')}
                  className={`inline-flex items-center gap-1 rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
                    viewMode === '3d'
                      ? 'bg-white text-blue-800 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Box className="h-3.5 w-3.5" aria-hidden="true" />
                  3D
                </button>
              </div>
              <button
                type="button"
                onClick={() => navigate('studio3d', { productId: product.id })}
                className="text-xs font-semibold text-blue-700 hover:underline"
              >
                {lang === 'hi' ? 'फ़ुल 3D स्टूडियो' : 'Full 3D Studio'}
              </button>
            </div>
            {viewMode === '3d' ? (
              <div className="p-3">
                <TabletStudio3D product={product} heightClass="h-[420px]" defaultCollapsed={false} />
              </div>
            ) : (
              <TabletImage product={product} className="aspect-[4/3]" />
            )}
            <div className="border-t border-slate-200 p-5 space-y-2">
              <h2 className="text-sm font-semibold text-slate-900">
                {t.pdp.conditionNotesTitle}
              </h2>
              <p className="text-sm leading-relaxed text-slate-600">
                {lang === 'hi' ? product.conditionNoteHi : product.conditionNoteEn}
              </p>
              <p className="pt-1 text-xs text-slate-500">
                ID: <span className="font-mono">{product.id}</span> · DEMO
              </p>
            </div>
          </div>
        </div>

        {/* Right column: contiguous purchase & enquiry module */}
        <div className="lg:col-span-6 space-y-8">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
              <span className="font-semibold text-blue-700 uppercase tracking-wide">
                {product.brand}
              </span>
              <span aria-hidden="true">·</span>
              <span>{t.conditionLabels[product.condition]}</span>
              <span aria-hidden="true">·</span>
              <span>{product.conditionGrade}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">DEMO</span>
            </div>

            {product.isSponsored && (
              <p className="mt-3 rounded-lg bg-orange-50 px-3 py-2 text-xs font-medium text-orange-800 border border-orange-200">
                {t.pdp.sponsoredDisclosure}
              </p>
            )}

            <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {product.title}
            </h1>

            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              {lang === 'hi' ? product.descriptionHi : product.descriptionEn}
            </p>

            <div className="mt-5 border-y border-slate-100 py-4">
              <p className="text-3xl font-bold tracking-tight text-slate-900 tabular-nums">
                {formatINR(product.priceINR)}
              </p>
              <p className="mt-1 text-xs text-slate-500">{t.pdp.priceNote}</p>
            </div>

            {/* Key details rows */}
            <dl className="mt-5 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs text-slate-500">{t.pdp.warrantyLabel}</dt>
                <dd className="font-semibold text-slate-900 mt-0.5">
                  {lang === 'hi' ? product.warrantyHi : product.warrantyEn}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">{t.pdp.availabilityLabel}</dt>
                <dd className="font-semibold text-slate-900 mt-0.5">
                  {product.inStock ? t.pdp.inStock : t.pdp.outOfStock}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">{t.pdp.conditionLabel}</dt>
                <dd className="font-medium text-slate-900 mt-0.5">
                  {t.conditionLabels[product.condition]} · {product.conditionGrade}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">{t.pdp.sellerLabel}</dt>
                <dd className="font-medium text-slate-900 mt-0.5">
                  {product.sellerName} ({product.sellerCity})
                </dd>
              </div>
            </dl>

            <div className="mt-4 flex items-center gap-2 text-xs text-slate-600">
              <ShieldCheck
                className={`h-4 w-4 ${
                  product.sellerVerified ? 'text-blue-700' : 'text-slate-400'
                }`}
                aria-hidden="true"
              />
              <span>
                {product.sellerVerified ? t.pdp.verifiedDemo : t.pdp.pendingDemo}
              </span>
            </div>

            {/* Primary actions */}
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              {product.affiliateUrl && (
                <button
                  type="button"
                  onClick={() => openAffiliatePreview(product)}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-orange-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-orange-700"
                >
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  {t.pdp.affiliateBtn}
                </button>
              )}

              <button
                type="button"
                onClick={() => toggleCompare(product.id)}
                className={`inline-flex items-center justify-center gap-2 rounded-lg border px-4 py-3 text-sm font-semibold transition-colors ${
                  isCompared
                    ? 'border-blue-700 bg-blue-50 text-blue-800'
                    : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
                }`}
              >
                <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
                {isCompared ? t.pdp.compareAdded : t.pdp.compareBtn}
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                className={`inline-flex items-center justify-center gap-2 rounded-lg border px-4 py-3 text-sm font-semibold transition-colors ${
                  isWishlisted
                    ? 'border-orange-300 bg-orange-50 text-orange-700'
                    : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
                }`}
              >
                <Heart
                  className="h-4 w-4"
                  fill={isWishlisted ? 'currentColor' : 'none'}
                  aria-hidden="true"
                />
                {isWishlisted ? t.pdp.wishlistSaved : t.pdp.wishlistBtn}
              </button>
            </div>

            {product.affiliateUrl && (
              <p className="mt-2.5 text-xs text-slate-500">
                {lang === 'hi' ? product.commissionNoteHi : product.commissionNoteEn}
              </p>
            )}

            {/* Payment disabled transparency notice */}
            <div className="mt-5 flex items-start gap-2.5 rounded-lg border border-blue-200 bg-blue-50 p-3.5 text-xs text-blue-950">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-blue-700" aria-hidden="true" />
              <div>
                <p className="font-semibold">{t.pdp.paymentNoticeTitle}</p>
                <p className="mt-0.5 leading-relaxed">{t.pdp.paymentNoticeBody}</p>
              </div>
            </div>
          </div>

          {/* Specifications table */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
            <h2 className="text-lg font-bold text-slate-900">{t.pdp.specsTitle}</h2>
            <dl className="mt-4 divide-y divide-slate-100 text-sm">
              {specRows.map((row) => (
                <div
                  key={row.label}
                  className="grid grid-cols-3 gap-4 py-3"
                >
                  <dt className="text-slate-500 font-medium">{row.label}</dt>
                  <dd className="col-span-2 text-slate-900 tabular-nums">{row.value}</dd>
                </div>
              ))}
            </dl>
          </section>

          {/* Direct Product Enquiry Form */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
            <h2 className="text-lg font-bold text-slate-900">{t.pdp.enquiryTitle}</h2>
            <p className="mt-1 text-sm text-slate-600">{t.pdp.enquirySub}</p>

            {submitted && (
              <div className="mt-4 flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 p-3 text-sm text-blue-900">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-blue-700" />
                <span>{t.pdp.enquirySent}</span>
              </div>
            )}

            <form onSubmit={handleEnquirySubmit} className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {t.pdp.nameLabel} *
                </label>
                <input
                  required
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {t.pdp.phoneLabel} *
                </label>
                <input
                  required
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {t.pdp.emailLabel}
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {t.pdp.cityLabel}
                </label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700">
                  {t.pdp.messageLabel} *
                </label>
                <textarea
                  required
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <button
                  type="submit"
                  className="rounded-lg bg-blue-700 px-6 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
                >
                  {t.pdp.submitEnquiry}
                </button>
              </div>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}
