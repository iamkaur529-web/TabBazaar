import { ExternalLink, X, ShieldAlert } from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { formatINR } from '../utils/format';

export function AffiliateModal() {
  const { t, affiliatePreviewProduct, closeAffiliatePreview, logAffiliateClick } = useMarketplace();

  if (!affiliatePreviewProduct) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="affiliate-modal-title"
      onClick={closeAffiliatePreview}
    >
      <div
        className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-orange-700">DEMO · {t.pdp.affiliateDisclosure}</p>
            <h2 id="affiliate-modal-title" className="mt-1 text-lg font-bold text-slate-900">
              {t.affiliate.modalTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={closeAffiliatePreview}
            aria-label={t.affiliate.modalClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 space-y-3 rounded-lg bg-slate-50 p-4 border border-slate-200 text-sm">
          <div className="flex justify-between gap-4">
            <span className="text-slate-600">Tablet</span>
            <span className="font-semibold text-slate-900 text-right">
              {affiliatePreviewProduct.title}
            </span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-slate-600">{t.affiliate.modalPartner}</span>
            <span className="font-medium text-slate-900 text-right">
              {affiliatePreviewProduct.affiliatePartner || 'Approved Partner (DEMO)'}
            </span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-slate-600">{t.affiliate.modalPrice}</span>
            <span className="font-bold text-slate-900 tabular-nums">
              {formatINR(affiliatePreviewProduct.priceINR)}
            </span>
          </div>
          <div className="border-t border-slate-200 pt-2.5">
            <span className="block text-xs text-slate-500">{t.affiliate.modalUrl}</span>
            <span className="mt-0.5 block break-all font-mono text-xs text-blue-700">
              {affiliatePreviewProduct.affiliateUrl ||
                'https://example.com/demo-affiliate/partner-redirect'}
            </span>
          </div>
        </div>

        <div className="mt-4 flex items-start gap-2.5 rounded-lg bg-blue-50 p-3.5 text-xs leading-relaxed text-blue-900">
          <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5 text-blue-700" aria-hidden="true" />
          <p>{t.affiliate.modalDisclosure}</p>
        </div>

        <div className="mt-6 flex flex-col-reverse sm:flex-row sm:justify-end gap-3">
          <button
            type="button"
            onClick={closeAffiliatePreview}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            {t.affiliate.modalClose}
          </button>
          <button
            type="button"
            onClick={() => logAffiliateClick(affiliatePreviewProduct)}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-orange-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-orange-700"
          >
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
            {t.affiliate.modalLog}
          </button>
        </div>
      </div>
    </div>
  );
}
