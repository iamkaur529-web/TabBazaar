import { useState } from 'react';
import { Tablet } from 'lucide-react';
import { TabletProduct } from '../types/marketplace';

interface TabletImageProps {
  product: Pick<TabletProduct, 'title' | 'brand' | 'model' | 'imageUrl' | 'accentColor'>;
  className?: string;
}

export function TabletImage({ product, className = 'aspect-[4/3]' }: TabletImageProps) {
  const [failed, setFailed] = useState(false);

  if (product.imageUrl && !failed) {
    return (
      <div className={`relative w-full overflow-hidden bg-slate-100 ${className}`}>
        <img
          src={product.imageUrl}
          alt={product.title}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative flex w-full flex-col items-center justify-center overflow-hidden bg-slate-100 p-6 ${className}`}
    >
      <div
        className="flex h-[74%] w-[62%] max-w-[180px] flex-col justify-between rounded-xl border border-slate-300 bg-white p-3.5 shadow-sm"
      >
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-semibold tracking-wide text-slate-500 uppercase">
            {product.brand}
          </span>
          <Tablet className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
        </div>
        <div className="my-2 flex-1 rounded-md bg-gradient-to-br from-blue-50 via-slate-50 to-orange-50 border border-slate-100 flex items-center justify-center px-2 text-center">
          <span className="text-xs font-semibold text-slate-700 leading-snug line-clamp-2">
            {product.model}
          </span>
        </div>
        <div className="mx-auto h-1 w-8 rounded-full bg-slate-200" aria-hidden="true" />
      </div>
    </div>
  );
}
