import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Check,
  X,
  RotateCcw,
  MessageSquare,
  Package,
  Clock,
} from 'lucide-react';
import axiosClient from '../api/axiosClient';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/common/StatusBadge';

const TABS = [
  { key: 'borrowed', label: 'Borrowed' },
  { key: 'lent', label: 'Lent' },
  { key: 'history', label: 'History' },
  { key: 'listings', label: 'My Listings' },
];

export default function MyActivityPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('borrowed');
  const [borrowed, setBorrowed] = useState([]);
  const [lent, setLent] = useState([]);
  const [myItems, setMyItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    loadActivity();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user.userId]);

  const loadActivity = async () => {
    setLoading(true);
    setError('');
    try {
      const [borrowRes, lendRes, itemsRes] = await Promise.all([
        axiosClient.get(`/borrow-requests/borrower/${user.userId}`),
        axiosClient.get(`/borrow-requests/lender/${user.userId}`),
        axiosClient.get(`/items/owner/${user.userId}`),
      ]);
      setBorrowed(borrowRes.data);
      setLent(lendRes.data);
      setMyItems(itemsRes.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRequestAction = async (id, action, paramKey) => {
    setError('');
    setActionId(id);
    try {
      await axiosClient.patch(`/borrow-requests/${id}/${action}`, null, {
        params: { [paramKey]: user.userId },
      });
      await loadActivity();
    } catch (err) {
      setError(err.message);
    } finally {
      setActionId(null);
    }
  };

  const activeBorrowed = borrowed.filter(
    (r) => r.status === 'PENDING' || r.status === 'APPROVED'
  );
  const activeLent = lent.filter(
    (r) => r.status === 'PENDING' || r.status === 'APPROVED'
  );
  const historyList = [
    ...borrowed
      .filter((r) => ['RETURNED', 'REJECTED', 'CANCELLED'].includes(r.status))
      .map((r) => ({ ...r, role: 'Borrowed' })),
    ...lent
      .filter((r) => ['RETURNED', 'REJECTED', 'CANCELLED'].includes(r.status))
      .map((r) => ({ ...r, role: 'Lent' })),
  ].sort((a, b) => b.id - a.id);

  const openChat = (req, otherUserId, otherUserName) => {
    navigate(
      `/messages?itemId=${req.itemId}&otherUserId=${otherUserId}&otherUserName=${encodeURIComponent(
        otherUserName
      )}&itemName=${encodeURIComponent(req.itemName)}`
    );
  };

  const getTabCount = (key) => {
    if (key === 'borrowed') return activeBorrowed.length;
    if (key === 'lent') return activeLent.length;
    if (key === 'history') return historyList.length;
    return myItems.length;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Activity</h1>
        <p className="mt-1 text-sm text-slate-500">
          Track your borrowed items, incoming requests, and lending history.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key)}
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition cursor-pointer ${
              activeTab === tab.key
                ? 'bg-emerald-700 text-white shadow-xs'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            {tab.label} ({getTabCount(tab.key)})
          </button>
        ))}
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {loading ? (
        <p className="py-12 text-center text-sm text-slate-500">Loading activity...</p>
      ) : (
        <div className="space-y-4">
          {/* BORROWED TAB */}
          {activeTab === 'borrowed' &&
            (activeBorrowed.length === 0 ? (
              <EmptyState
                title="No active borrows"
                subtitle="Explore items on campus and send a borrow request."
              />
            ) : (
              activeBorrowed.map((req) => (
                <div
                  key={req.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center"
                >
                  <div className="flex items-center gap-4">
                    <ItemThumb photo={req.itemPhoto} name={req.itemName} />
                    <div>
                      <div className="flex items-center gap-2.5">
                        <Link
                          to={`/items/${req.itemId}`}
                          className="text-base font-semibold text-slate-900 hover:text-emerald-700"
                        >
                          {req.itemName}
                        </Link>
                        <StatusBadge status={req.status} />
                      </div>
                      <p className="mt-1 text-xs text-slate-500">
                        Lender: <span className="font-medium text-slate-700">{req.lenderName}</span> •{' '}
                        {req.startDate} to {req.endDate}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openChat(req, req.lenderId, req.lenderName)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      <MessageSquare className="h-3.5 w-3.5" />
                      Message
                    </button>
                    {req.status === 'PENDING' && (
                      <button
                        type="button"
                        disabled={actionId === req.id}
                        onClick={() => handleRequestAction(req.id, 'cancel', 'borrowerId')}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50 cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" />
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              ))
            ))}

          {/* LENT TAB */}
          {activeTab === 'lent' &&
            (activeLent.length === 0 ? (
              <EmptyState
                title="No active lending requests"
                subtitle="Incoming borrow requests for your items will show up here."
              />
            ) : (
              activeLent.map((req) => (
                <div
                  key={req.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center"
                >
                  <div className="flex items-center gap-4">
                    <ItemThumb photo={req.itemPhoto} name={req.itemName} />
                    <div>
                      <div className="flex items-center gap-2.5">
                        <Link
                          to={`/items/${req.itemId}`}
                          className="text-base font-semibold text-slate-900 hover:text-emerald-700"
                        >
                          {req.itemName}
                        </Link>
                        <StatusBadge status={req.status} />
                      </div>
                      <p className="mt-1 text-xs text-slate-500">
                        Requested by{' '}
                        <span className="font-medium text-slate-700">{req.borrowerName}</span> •{' '}
                        {req.startDate} to {req.endDate}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openChat(req, req.borrowerId, req.borrowerName)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      <MessageSquare className="h-3.5 w-3.5" />
                      Message
                    </button>

                    {req.status === 'PENDING' && (
                      <>
                        <button
                          type="button"
                          disabled={actionId === req.id}
                          onClick={() => handleRequestAction(req.id, 'approve', 'lenderId')}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-50 cursor-pointer"
                        >
                          <Check className="h-3.5 w-3.5" />
                          Approve
                        </button>
                        <button
                          type="button"
                          disabled={actionId === req.id}
                          onClick={() => handleRequestAction(req.id, 'reject', 'lenderId')}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50 cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5" />
                          Reject
                        </button>
                      </>
                    )}

                    {req.status === 'APPROVED' && (
                      <button
                        type="button"
                        disabled={actionId === req.id}
                        onClick={() => handleRequestAction(req.id, 'return', 'lenderId')}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        Mark Returned
                      </button>
                    )}
                  </div>
                </div>
              ))
            ))}

          {/* HISTORY TAB */}
          {activeTab === 'history' &&
            (historyList.length === 0 ? (
              <EmptyState
                title="No history yet"
                subtitle="Returned, rejected, and cancelled requests appear here."
              />
            ) : (
              historyList.map((req) => (
                <div
                  key={`${req.role}-${req.id}`}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center"
                >
                  <div className="flex items-center gap-4">
                    <ItemThumb photo={req.itemPhoto} name={req.itemName} />
                    <div>
                      <div className="flex items-center gap-2.5">
                        <span className="text-base font-semibold text-slate-900">
                          {req.itemName}
                        </span>
                        <StatusBadge status={req.status} />
                      </div>
                      <p className="mt-1 text-xs text-slate-500">
                        {req.role} • {req.startDate} to {req.endDate}
                        {req.returnDate ? ` • Returned on ${req.returnDate}` : ''}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            ))}

          {/* MY LISTINGS TAB */}
          {activeTab === 'listings' &&
            (myItems.length === 0 ? (
              <EmptyState
                title="You haven't listed any items"
                subtitle="List a book or calculator to start sharing with campus peers."
              />
            ) : (
              myItems.map((item) => (
                <Link
                  key={item.itemId}
                  to={`/items/${item.itemId}`}
                  className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 hover:border-emerald-300 transition"
                >
                  <div className="flex items-center gap-4">
                    <ItemThumb photo={item.itemPhoto} name={item.itemName} />
                    <div>
                      <p className="text-base font-semibold text-slate-900">{item.itemName}</p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {item.category} •{' '}
                        {item.lendingType === 'FREE' ? 'Free' : `₹${item.price}/week`}
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={item.status} />
                </Link>
              ))
            ))}
        </div>
      )}
    </div>
  );
}

function ItemThumb({ photo, name }) {
  const [err, setErr] = useState(false);
  return (
    <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-slate-100 text-slate-400">
      {photo && !err ? (
        <img
          src={photo}
          alt={name}
          onError={() => setErr(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <Package className="h-6 w-6" />
      )}
    </div>
  );
}

function EmptyState({ title, subtitle }) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-14 text-center">
      <Clock className="mx-auto h-9 w-9 text-slate-300" />
      <p className="mt-3 text-base font-semibold text-slate-800">{title}</p>
      <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
    </div>
  );
}
