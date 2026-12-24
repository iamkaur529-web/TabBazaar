import React, { useState } from 'react';
import { CheckCircle2, Info } from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { ALL_BRANDS, BRAND_IMAGES } from '../data/demoData';
import { BrandName, TabletCondition } from '../types/marketplace';
import { formatINR } from '../utils/format';

export function SellerPage() {
  const { t, sellers, fees, registerSeller, submitProduct, navigate } = useMarketplace();
  const [activeTab, setActiveTab] = useState<'register' | 'submit'>('register');

  // Seller registration state
  const [businessName, setBusinessName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [sellerType, setSellerType] = useState<'Retailer' | 'Refurbisher' | 'Individual'>('Retailer');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [gstNumber, setGstNumber] = useState('');
  const [regDone, setRegDone] = useState(false);

  // Product submission state
  const [title, setTitle] = useState('');
  const [brand, setBrand] = useState<BrandName>('Samsung');
  const [model, setModel] = useState('');
  const [condition, setCondition] = useState<TabletCondition>('refurbished');
  const [grade, setGrade] = useState('Grade A');
  const [priceINR, setPriceINR] = useState('18999');
  const [warranty, setWarranty] = useState('6 Months Seller Warranty');
  const [sellerId, setSellerId] = useState(sellers[0]?.id || '');
  const [display, setDisplay] = useState('11.0" IPS LCD, 90Hz');
  const [processor, setProcessor] = useState('Snapdragon 680');
  const [ram, setRam] = useState('6 GB');
  const [storage, setStorage] = useState('128 GB');
  const [battery, setBattery] = useState('8000 mAh');
  const [camera, setCamera] = useState('8 MP Rear / 5 MP Front');
  const [os, setOs] = useState('Android 14');
  const [connectivity, setConnectivity] = useState('Wi-Fi, Bluetooth 5.2, USB-C');
  const [weight, setWeight] = useState('495 g');
  const [conditionNotes, setConditionNotes] = useState('');
  const [description, setDescription] = useState('');
  const [affiliateUrl, setAffiliateUrl] = useState('');
  const [requestSponsored, setRequestSponsored] = useState(false);
  const [submitDone, setSubmitDone] = useState(false);

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!businessName.trim() || !ownerName.trim() || !city.trim() || !phone.trim() || !email.trim()) {
      return;
    }
    const created = registerSeller({
      businessName: `${businessName.trim()} (DEMO)`,
      ownerName: ownerName.trim(),
      city: city.trim(),
      state: state.trim() || 'India',
      phone: phone.trim(),
      email: email.trim(),
      gstNumber: gstNumber.trim() || 'Not provided (DEMO)',
      sellerType,
    });
    setSellerId(created.id);
    setBusinessName('');
    setOwnerName('');
    setCity('');
    setState('');
    setPhone('');
    setEmail('');
    setGstNumber('');
    setRegDone(true);
  };

  const handleProductSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericPrice = Number(priceINR);
    if (!title.trim() || !model.trim() || Number.isNaN(numericPrice) || numericPrice <= 0) return;

    const seller = sellers.find((s) => s.id === sellerId) || sellers[0];
    const variantKey = brand.toLowerCase();
    const mappedImage = BRAND_IMAGES[variantKey];
    const imageVariant =
      variantKey === 'samsung' ||
      variantKey === 'lenovo' ||
      variantKey === 'xiaomi' ||
      variantKey === 'redmi' ||
      variantKey === 'oneplus'
        ? variantKey
        : 'minimal';

    submitProduct({
      title: title.trim(),
      brand,
      model: model.trim(),
      condition,
      conditionGrade: grade.trim() || (condition === 'new' ? 'Factory Sealed' : 'Good Condition'),
      conditionNoteEn: conditionNotes.trim() || 'Submitted via DEMO seller portal.',
      conditionNoteHi: conditionNotes.trim() || 'DEMO विक्रेता पोर्टल द्वारा सबमिट किया गया।',
      priceINR: Math.round(numericPrice),
      warrantyEn: warranty.trim() || 'Seller warranty details on enquiry',
      warrantyHi: warranty.trim() || 'पूछताछ पर वारंटी विवरण',
      sellerId: seller?.id || 'SEL-DEMO-01',
      sellerName: seller?.businessName || 'Registered Seller (DEMO)',
      sellerCity: seller?.city || 'India',
      sellerVerified: Boolean(seller?.verified),
      imageUrl: mappedImage,
      imageVariant,
      accentColor: '#1D4ED8',
      descriptionEn: description.trim() || `${brand} ${model} submitted for marketplace review.`,
      descriptionHi: description.trim() || `समीक्षा के लिए भेजा गया ${brand} ${model}।`,
      specs: {
        display: display.trim(),
        processor: processor.trim(),
        ram: ram.trim(),
        storage: storage.trim(),
        battery: battery.trim(),
        camera: camera.trim(),
        os: os.trim(),
        connectivity: connectivity.trim(),
        weight: weight.trim(),
      },
      affiliatePartner: affiliateUrl.trim() ? 'Seller Affiliate Link (DEMO)' : '',
      affiliateUrl: affiliateUrl.trim(),
      commissionNoteEn: affiliateUrl.trim()
        ? 'Affiliate link provided by seller — reviewed before publishing.'
        : 'Direct enquiry listing (DEMO).',
      commissionNoteHi: affiliateUrl.trim()
        ? 'विक्रेता द्वारा दिया गया एफिलिएट लिंक — प्रकाशन से पहले जांचा जाएगा।'
        : 'सीधी पूछताछ लिस्टिंग (DEMO)।',
      isSponsored: requestSponsored,
    });

    setTitle('');
    setModel('');
    setConditionNotes('');
    setDescription('');
    setAffiliateUrl('');
    setRequestSponsored(false);
    setSubmitDone(true);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      <div className="border-b border-slate-200 pb-6">
        <p className="text-xs font-semibold text-blue-700">DEMO · Seller Portal</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">{t.seller.title}</h1>
        <p className="mt-1.5 text-sm text-slate-600">{t.seller.sub}</p>
      </div>

      {/* Transparent fee disclosure */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <Info className="h-5 w-5 shrink-0 text-blue-700 mt-0.5" aria-hidden="true" />
          <div className="flex-1">
            <h2 className="text-sm font-semibold text-slate-900">{t.seller.feeNoticeTitle}</h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              {fees.feesEnabled ? t.seller.feeNoticeActive : t.seller.feeNoticeDisabled}
            </p>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3 border-t border-slate-100 pt-4 text-sm">
              <div>
                <p className="text-xs text-slate-500">{t.seller.listingFee}</p>
                <p className="mt-0.5 font-bold text-slate-900 tabular-nums">
                  {fees.feesEnabled ? formatINR(fees.listingFeeINR) : '₹0 (Disabled in DEMO)'}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">{t.seller.commissionFee}</p>
                <p className="mt-0.5 font-bold text-slate-900 tabular-nums">
                  {fees.feesEnabled ? `${fees.commissionPercent}%` : '0% (Disabled in DEMO)'}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">{t.seller.sponsoredFee}</p>
                <p className="mt-0.5 font-bold text-slate-900 tabular-nums">
                  {fees.feesEnabled ? formatINR(fees.sponsoredFeeINR) : '₹0 (Disabled in DEMO)'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Tabs */}
      <div className="flex items-center gap-1 rounded-lg bg-slate-200/70 p-1 w-fit">
        <button
          type="button"
          onClick={() => setActiveTab('register')}
          className={`rounded-md px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
            activeTab === 'register'
              ? 'bg-white text-blue-800 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          {t.seller.tabRegister}
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('submit')}
          className={`rounded-md px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
            activeTab === 'submit'
              ? 'bg-white text-blue-800 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          {t.seller.tabSubmit}
        </button>
      </div>

      {activeTab === 'register' ? (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <h2 className="text-xl font-bold text-slate-900">{t.seller.registerHeading}</h2>

          {regDone && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-blue-200 bg-blue-50 p-3.5 text-sm text-blue-900">
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-blue-700" />
                {t.seller.registerSuccess}
              </span>
              <button
                type="button"
                onClick={() => navigate('admin')}
                className="font-semibold text-blue-800 underline"
              >
                {t.nav.admin}
              </button>
            </div>
          )}

          <form onSubmit={handleRegister} className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {t.seller.businessName} *
              </label>
              <input
                required
                type="text"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {t.seller.ownerName} *
              </label>
              <input
                required
                type="text"
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {t.seller.sellerType}
              </label>
              <select
                value={sellerType}
                onChange={(e) => setSellerType(e.target.value as typeof sellerType)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="Retailer">Retailer</option>
                <option value="Refurbisher">Refurbisher</option>
                <option value="Individual">Individual</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {t.seller.gstNumber}
              </label>
              <input
                type="text"
                value={gstNumber}
                onChange={(e) => setGstNumber(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">{t.seller.city} *</label>
              <input
                required
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">{t.seller.state}</label>
              <input
                type="text"
                value={state}
                onChange={(e) => setState(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">{t.seller.phone} *</label>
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
              <label className="block text-xs font-semibold text-slate-700">{t.seller.email} *</label>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2 pt-2">
              <button
                type="submit"
                className="rounded-lg bg-blue-700 px-6 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
              >
                {t.seller.registerBtn}
              </button>
            </div>
          </form>
        </section>
      ) : (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <h2 className="text-xl font-bold text-slate-900">{t.seller.submitHeading}</h2>
          <p className="mt-1 text-sm text-slate-600">{t.seller.submitSub}</p>

          {submitDone && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-blue-200 bg-blue-50 p-3.5 text-sm text-blue-900">
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-blue-700" />
                {t.seller.submitSuccess}
              </span>
              <button
                type="button"
                onClick={() => navigate('admin')}
                className="font-semibold text-blue-800 underline"
              >
                {t.nav.admin}
              </button>
            </div>
          )}

          <form onSubmit={handleProductSubmit} className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700">
                {t.seller.modelTitle} *
              </label>
              <input
                required
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Samsung Galaxy Tab A9 (Wi-Fi, 64 GB)"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">{t.seller.brand}</label>
              <select
                value={brand}
                onChange={(e) => setBrand(e.target.value as BrandName)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                {ALL_BRANDS.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">{t.seller.model} *</label>
              <input
                required
                type="text"
                value={model}
                onChange={(e) => setModel(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {t.seller.condition}
              </label>
              <select
                value={condition}
                onChange={(e) => setCondition(e.target.value as TabletCondition)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="new">{t.conditionLabels.new}</option>
                <option value="refurbished">{t.conditionLabels.refurbished}</option>
                <option value="used">{t.conditionLabels.used}</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">{t.seller.grade}</label>
              <input
                type="text"
                value={grade}
                onChange={(e) => setGrade(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {t.seller.priceINR} *
              </label>
              <input
                required
                type="number"
                min={1000}
                value={priceINR}
                onChange={(e) => setPriceINR(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {t.seller.warranty}
              </label>
              <input
                type="text"
                value={warranty}
                onChange={(e) => setWarranty(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700">
                {t.seller.sellerSelect}
              </label>
              <select
                value={sellerId}
                onChange={(e) => setSellerId(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                {sellers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.businessName} — {s.city}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">{t.seller.display}</label>
              <input
                type="text"
                value={display}
                onChange={(e) => setDisplay(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {t.seller.processor}
              </label>
              <input
                type="text"
                value={processor}
                onChange={(e) => setProcessor(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">{t.seller.ram}</label>
              <input
                type="text"
                value={ram}
                onChange={(e) => setRam(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">{t.seller.storage}</label>
              <input
                type="text"
                value={storage}
                onChange={(e) => setStorage(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">{t.seller.battery}</label>
              <input
                type="text"
                value={battery}
                onChange={(e) => setBattery(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">{t.seller.camera}</label>
              <input
                type="text"
                value={camera}
                onChange={(e) => setCamera(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">{t.seller.os}</label>
              <input
                type="text"
                value={os}
                onChange={(e) => setOs(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {t.seller.connectivity}
              </label>
              <input
                type="text"
                value={connectivity}
                onChange={(e) => setConnectivity(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">{t.seller.weight}</label>
              <input
                type="text"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700">
                {t.seller.conditionNotes}
              </label>
              <textarea
                rows={2}
                value={conditionNotes}
                onChange={(e) => setConditionNotes(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700">
                {t.seller.description}
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700">
                {t.seller.affiliateUrl}
              </label>
              <input
                type="url"
                value={affiliateUrl}
                onChange={(e) => setAffiliateUrl(e.target.value)}
                placeholder="https://example.com/approved-partner-link"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={requestSponsored}
                  onChange={(e) => setRequestSponsored(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 accent-orange-600"
                />
                {t.seller.requestSponsored}
              </label>
            </div>

            <div className="sm:col-span-2 pt-2">
              <button
                type="submit"
                className="rounded-lg bg-orange-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-orange-700"
              >
                {t.seller.submitBtn}
              </button>
            </div>
          </form>
        </section>
      )}
    </div>
  );
}
