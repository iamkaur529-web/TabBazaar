import { useState } from 'react';
import { ArrowRight, Heart, ArrowLeftRight } from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { TabletStudio3D } from '../components/TabletStudio3D';
import { formatINR } from '../utils/format';

export function Studio3DPage() {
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
  } = useMarketplace();

  const approved = products.filter((p) => p.status === 'approved');
  const initialId =
    selectedProductId && approved.some((p) => p.id === selectedProductId)
      ? selectedProductId
      : approved[0]?.id || '';

  const [activeId, setActiveId] = useState<string>(initialId);
  const activeProduct = approved.find((p) => p.id === activeId) || approved[0];

  if (!activeProduct) return null;

  const isWishlisted = wishlistIds.includes(activeProduct.id);
  const isCompared = compareIds.includes(activeProduct.id);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 space-y-6">
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-semibold text-blue-700">
            TabBazaar · Three.js PBR · DEMO
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {lang === 'hi' ? 'इंटरैक्टिव 3D टैबलेट स्टूडियो' : 'Interactive 3D Tablet Studio'}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {lang === 'hi'
              ? 'घुमाने के लिए ड्रैग करें, ज़ूम करें, फ़िनिश बदलें या अंदरूनी पार्ट्स देखने के लिए Explode स्लाइडर चलाएं (H से कंट्रोल्स छुपाएं)।'
              : 'Drag to orbit, scroll to zoom, switch metallic finishes, or slide Explode to inspect internal hardware (press H to hide controls).'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={activeProduct.id}
            onChange={(e) => setActiveId(e.target.value)}
            aria-label={lang === 'hi' ? 'टैबलेट चुनें' : 'Select tablet model'}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-900"
          >
            {approved.map((item) => (
              <option key={item.id} value={item.id}>
                {item.title} — {formatINR(item.priceINR)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main unobstructed 3D viewport */}
      <TabletStudio3D product={activeProduct} heightClass="h-[580px] sm:h-[620px]" />

      {/* Quick spec strip & actions below viewport */}
      <section className="grid grid-cols-1 gap-6 rounded-xl border border-slate-200 bg-white p-6 md:grid-cols-12 md:items-center">
        <div className="md:col-span-7 space-y-2">
          <p className="text-xs text-slate-500">
            {activeProduct.brand} · {t.conditionLabels[activeProduct.condition]} ·{' '}
            {activeProduct.conditionGrade} · DEMO
          </p>
          <h2 className="text-xl font-bold text-slate-900">{activeProduct.title}</h2>
          <p className="text-sm text-slate-600">
            {activeProduct.specs.display} · {activeProduct.specs.processor} ·{' '}
            {activeProduct.specs.ram} / {activeProduct.specs.storage} · {activeProduct.specs.battery}
          </p>
        </div>

        <div className="md:col-span-5 flex flex-wrap items-center gap-3 md:justify-end">
          <p className="text-2xl font-bold text-slate-900 tabular-nums mr-2">
            {formatINR(activeProduct.priceINR)}
          </p>
          <button
            type="button"
            onClick={() => navigate('product', { productId: activeProduct.id })}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 whitespace-nowrap"
          >
            {t.card.viewDetails}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => toggleCompare(activeProduct.id)}
            aria-label={t.card.compare}
            className={`inline-flex items-center justify-center rounded-lg border p-2.5 transition-colors ${
              isCompared
                ? 'border-blue-700 bg-blue-50 text-blue-800'
                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => toggleWishlist(activeProduct.id)}
            aria-label={t.card.wishlistAdd}
            className={`inline-flex items-center justify-center rounded-lg border p-2.5 transition-colors ${
              isWishlisted
                ? 'border-orange-300 bg-orange-50 text-orange-600'
                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Heart
              className="h-4 w-4"
              fill={isWishlisted ? 'currentColor' : 'none'}
              aria-hidden="true"
            />
          </button>
        </div>
      </section>
    </div>
  );
}
