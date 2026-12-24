import { X } from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';

export function ToastViewport() {
  const { toasts, dismissToast } = useMarketplace();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-[calc(100%-2rem)]"
      aria-live="polite"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`flex items-center justify-between gap-3 rounded-lg border px-4 py-3 text-sm font-medium shadow-lg transition-all ${
            toast.tone === 'success'
              ? 'border-blue-200 bg-slate-900 text-white'
              : toast.tone === 'warning'
                ? 'border-orange-300 bg-orange-50 text-orange-950'
                : 'border-slate-200 bg-white text-slate-900'
          }`}
        >
          <span>{toast.text}</span>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            aria-label="Dismiss notification"
            className="opacity-70 hover:opacity-100 shrink-0"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
