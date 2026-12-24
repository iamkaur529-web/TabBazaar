import { Heart, ArrowLeftRight } from 'lucide-react';
import { TabletProduct } from '../types/marketplace';
import { useMarketplace } from '../context/MarketplaceContext';
import { formatINR } from '../utils/format';
import { TabletImage } from './TabletImage';

interface ProductCardProps {
  product: TabletProduct;
}

export function ProductCard({ product }: ProductCardProps) {
  const { lang, t, navigate, wishlistIds, compareIds, toggleWishlist, toggleCompare } =
    useMarketplace();

  const isWishlisted = wishlistIds.includes(product.id);
  const isCompared = compareIds.includes(product.id);

  const kicker = product.isSponsored
    ? `${t.card.sponsored} · ${t.card.demo}`
    : `${t.conditionLabels[product.condition]} · ${product.conditionGrade}`;

  const warrantyText = lang === 'hi' ? product.warrantyHi : product.warrantyEn;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <button
        type="button"
        onClick={() => navigate('product', { productId: product.id })}
        className="block w-full text-left focus-visible:outline-offset-[-2px]"
      >
        <TabletImage product={product} className="aspect-[4/3]" />
      </button>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
          <span
            className={`truncate ${
              product.isSponsored ? 'font-semibold text-orange-700' : 'text-slate-600'
            }`}
          >
            {kicker}
          </span>
          {!product.isSponsored && (
            <span className="shrink-0 font-mono text-[11px] text-slate-400">{t.card.demo}</span>
          )}
        </div>

        <p className="mt-2 text-xs font-medium text-slate-500 uppercase tracking-wide">
          {product.brand}
        </p>

        <h3 className="mt-1 text-base font-semibold leading-snug text-slate-900">
          <button
            type="button"
            onClick={() => navigate('product', { productId: product.id })}
            className="text-left hover:text-blue-700 transition-colors line-clamp-2"
          >
            {product.title}
          </button>
        </h3>

        <p className="mt-2 text-lg font-bold tracking-tight text-slate-900 tabular-nums">
          {formatINR(product.priceINR)}
        </p>

        <p className="mt-1.5 text-xs text-slate-600 leading-relaxed line-clamp-2">
          {warrantyText} · {product.sellerCity}
        </p>

        <p className="mt-0.5 text-xs text-slate-500 truncate">{product.sellerName}</p>

        <div className="mt-auto pt-4 flex items-center justify-between gap-2 border-t border-slate-100">
          <button
            type="button"
            onClick={() => navigate('product', { productId: product.id })}
            className="flex-1 rounded-lg bg-blue-700 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-800 whitespace-nowrap"
          >
            {t.card.viewDetails}
          </button>

          <button
            type="button"
            onClick={() => toggleCompare(product.id)}
            aria-label={isCompared ? t.card.compared : t.card.compare}
            aria-pressed={isCompared}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              isCompared
                ? 'border-blue-700 bg-blue-50 text-blue-800'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">{isCompared ? t.card.compared : t.card.compare}</span>
          </button>

          <button
            type="button"
            onClick={() => toggleWishlist(product.id)}
            aria-label={isWishlisted ? t.card.wishlistRemove : t.card.wishlistAdd}
            aria-pressed={isWishlisted}
            className={`inline-flex h-[34px] w-[34px] items-center justify-center rounded-lg border transition-colors shrink-0 ${
              isWishlisted
                ? 'border-orange-300 bg-orange-50 text-orange-600'
                : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-50 hover:text-orange-600'
            }`}
          >
            <Heart
              className="h-4 w-4"
              fill={isWishlisted ? 'currentColor' : 'none'}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>
    </article>
  );
}
