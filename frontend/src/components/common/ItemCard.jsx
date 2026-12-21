import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Package } from 'lucide-react';
import StatusBadge from './StatusBadge';

const CATEGORY_LABELS = {
  BOOKS: 'Books',
  ELECTRONICS: 'Electronics',
  STATIONERY: 'Stationery',
  OTHER: 'Other',
};

export default function ItemCard({ item }) {
  const [imgError, setImgError] = useState(false);

  const feeText =
    item.lendingType === 'FREE'
      ? 'Free'
      : `₹${Number(item.price || 0).toFixed(0)} / week`;

  return (
    <Link
      to={`/items/${item.itemId}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
        {item.itemPhoto && !imgError ? (
          <img
            src={item.itemPhoto}
            alt={item.itemName}
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center text-slate-400">
            <Package className="h-10 w-10 mb-1" />
            <span className="text-xs">No photo</span>
          </div>
        )}
        <div className="absolute top-3 right-3">
          <StatusBadge status={item.status} />
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <h3 className="line-clamp-2 text-base font-semibold text-slate-900 group-hover:text-emerald-800">
            {item.itemName}
          </h3>
          {item.ownerName && (
            <p className="mt-1 text-xs text-slate-500">
              by {item.ownerName}
              {item.ownerDepartment ? ` • ${item.ownerDepartment}` : ''}
            </p>
          )}
        </div>

        <div className="mt-4 flex items-center justify-between gap-2 pt-3 border-t border-slate-100">
          <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
            {CATEGORY_LABELS[item.category] || item.category}
          </span>
          <span
            className={`text-sm font-bold ${
              item.lendingType === 'FREE' ? 'text-emerald-700' : 'text-slate-900'
            }`}
          >
            {feeText}
          </span>
        </div>
      </div>
    </Link>
  );
}
