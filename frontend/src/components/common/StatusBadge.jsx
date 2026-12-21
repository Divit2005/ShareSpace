const STATUS_STYLES = {
  AVAILABLE: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  ACTIVE: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  APPROVED: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  PENDING: 'bg-amber-100 text-amber-800 border-amber-200',
  UNAVAILABLE: 'bg-slate-200 text-slate-700 border-slate-300',
  RETURNED: 'bg-slate-100 text-slate-700 border-slate-200',
  REJECTED: 'bg-rose-100 text-rose-700 border-rose-200',
  CANCELLED: 'bg-slate-100 text-slate-500 border-slate-200',
};

const LABELS = {
  AVAILABLE: 'Available',
  UNAVAILABLE: 'Unavailable',
  PENDING: 'Pending',
  APPROVED: 'Active',
  ACTIVE: 'Active',
  REJECTED: 'Rejected',
  CANCELLED: 'Cancelled',
  RETURNED: 'Returned',
};

export default function StatusBadge({ status, label }) {
  const normalized = (status || '').toUpperCase();
  const style =
    STATUS_STYLES[normalized] || 'bg-slate-100 text-slate-700 border-slate-200';
  const displayLabel = label || LABELS[normalized] || status || 'Unknown';

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${style}`}
    >
      {displayLabel}
    </span>
  );
}
