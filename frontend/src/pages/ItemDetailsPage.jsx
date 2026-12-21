import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  MessageSquare,
  Package,
  Trash2,
  X,
  CheckCircle2,
} from 'lucide-react';
import axiosClient from '../api/axiosClient';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/common/StatusBadge';

export default function ItemDetailsPage() {
  const { itemId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [item, setItem] = useState(null);
  const [imgError, setImgError] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Borrow Request Modal (Screen 8)
  const [showModal, setShowModal] = useState(false);
  const today = new Date().toISOString().split('T')[0];
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchItem();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [itemId]);

  const fetchItem = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await axiosClient.get(`/items/${itemId}`);
      setItem(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleBorrowSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await axiosClient.post('/borrow-requests', {
        itemId: item.itemId,
        borrowerId: user.userId,
        startDate,
        endDate,
      });
      setShowModal(false);
      setSuccessMsg('Borrow request sent! Track its status in My Activity.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleStatus = async () => {
    const nextStatus = item.status === 'AVAILABLE' ? 'UNAVAILABLE' : 'AVAILABLE';
    try {
      const res = await axiosClient.patch(
        `/items/${item.itemId}/status`,
        null,
        { params: { status: nextStatus } }
      );
      setItem(res.data);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this listing permanently?')) return;
    try {
      await axiosClient.delete(`/items/${item.itemId}`);
      navigate('/explore');
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) {
    return <p className="py-12 text-center text-sm text-slate-500">Loading item details...</p>;
  }

  if (!item) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
        <p className="text-base font-semibold text-slate-800">{error || 'Item not found'}</p>
        <Link
          to="/explore"
          className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-emerald-700 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Explore
        </Link>
      </div>
    );
  }

  const isOwner = item.ownerId === user.userId;
  const feeDisplay =
    item.lendingType === 'FREE'
      ? 'Free'
      : `₹${Number(item.price || 0).toFixed(0)} / week`;

  return (
    <div className="space-y-6">
      <Link
        to="/explore"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-emerald-700"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Explore
      </Link>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {successMsg && (
        <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <span className="inline-flex items-center gap-2 font-medium">
            <CheckCircle2 className="h-4 w-4" />
            {successMsg}
          </span>
          <Link to="/my-activity" className="font-semibold underline">
            Go to My Activity
          </Link>
        </div>
      )}

      <div className="grid gap-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs md:grid-cols-2 md:p-8">
        {/* Photo */}
        <div className="overflow-hidden rounded-2xl border border-slate-100 bg-slate-100 aspect-[4/3]">
          {item.itemPhoto && !imgError ? (
            <img
              src={item.itemPhoto}
              alt={item.itemName}
              onError={() => setImgError(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center text-slate-400">
              <Package className="h-14 w-14 mb-2" />
              <span className="text-sm">No image provided</span>
            </div>
          )}
        </div>

        {/* Details */}
        <div className="flex flex-col justify-between space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                {item.category}
              </span>
              <StatusBadge status={item.status} />
            </div>

            <h1 className="mt-3 text-2xl font-bold text-slate-900 sm:text-3xl">
              {item.itemName}
            </h1>

            <p className="mt-2 text-xl font-bold text-emerald-700">{feeDisplay}</p>

            {/* Lender Card */}
            <div className="mt-6 flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-700 text-sm font-bold text-white">
                  {(item.ownerName || 'U').charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-900">{item.ownerName}</p>
                  <p className="text-xs text-slate-500">
                    {item.ownerDepartment}
                    {item.ownerYearOfStudy ? ` • Year ${item.ownerYearOfStudy}` : ''}
                  </p>
                </div>
              </div>

              {!isOwner && (
                <button
                  type="button"
                  onClick={() =>
                    navigate(
                      `/messages?itemId=${item.itemId}&otherUserId=${item.ownerId}&otherUserName=${encodeURIComponent(
                        item.ownerName
                      )}&itemName=${encodeURIComponent(item.itemName)}`
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  <MessageSquare className="h-3.5 w-3.5" />
                  Message
                </button>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          {isOwner ? (
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={handleToggleStatus}
                className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
              >
                Mark as {item.status === 'AVAILABLE' ? 'Unavailable' : 'Available'}
              </button>
              <button
                type="button"
                onClick={handleDelete}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
                Delete
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={item.status !== 'AVAILABLE'}
              onClick={() => setShowModal(true)}
              className="w-full rounded-xl bg-emerald-700 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-800 disabled:bg-slate-300 disabled:cursor-not-allowed transition cursor-pointer"
            >
              {item.status === 'AVAILABLE' ? 'Request to Borrow' : 'Currently Unavailable'}
            </button>
          )}
        </div>
      </div>

      {/* Screen 8: Borrow Request Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h2 className="text-lg font-bold text-slate-900">Request to Borrow</h2>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 flex items-center justify-between rounded-2xl bg-slate-50 p-3.5">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-900">{item.itemName}</p>
                <p className="text-xs text-slate-500">Owner: {item.ownerName}</p>
              </div>
              <span className="shrink-0 text-sm font-bold text-emerald-700">{feeDisplay}</span>
            </div>

            <form onSubmit={handleBorrowSubmit} className="mt-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                    <Calendar className="h-3.5 w-3.5" />
                    From
                  </label>
                  <input
                    type="date"
                    required
                    min={today}
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-emerald-600"
                  />
                </div>

                <div>
                  <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                    <Calendar className="h-3.5 w-3.5" />
                    To
                  </label>
                  <input
                    type="date"
                    required
                    min={startDate || today}
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-emerald-600"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 rounded-xl border border-slate-200 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 rounded-xl bg-emerald-700 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60 cursor-pointer"
                >
                  {submitting ? 'Sending...' : 'Send Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
