import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Package, Layers, ArrowRight, Clock } from 'lucide-react';
import axiosClient from '../api/axiosClient';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/common/StatusBadge';

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [borrowed, setBorrowed] = useState([]);
  const [lent, setLent] = useState([]);
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadDashboard = async () => {
      setLoading(true);
      setError('');
      try {
        const [borrowRes, lendRes, itemRes] = await Promise.all([
          axiosClient.get(`/borrow-requests/borrower/${user.userId}`),
          axiosClient.get(`/borrow-requests/lender/${user.userId}`),
          axiosClient.get(`/items/owner/${user.userId}`),
        ]);
        setBorrowed(borrowRes.data);
        setLent(lendRes.data);
        setListings(itemRes.data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    loadDashboard();
  }, [user.userId]);

  const activeBorrows = borrowed.filter((r) => r.status === 'APPROVED').length;
  const activeLends = lent.filter((r) => r.status === 'APPROVED').length;
  const pendingRequests = lent.filter((r) => r.status === 'PENDING').length;

  const recentActivity = [
    ...borrowed.map((r) => ({ ...r, roleLabel: `Borrowing from ${r.lenderName}` })),
    ...lent.map((r) => ({ ...r, roleLabel: `Lending to ${r.borrowerName}` })),
  ]
    .sort((a, b) => b.id - a.id)
    .slice(0, 5);

  const firstName = (user?.name || 'Student').split(' ')[0];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            {getGreeting()}, {firstName}!
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Here&apos;s what&apos;s happening in your ShareSpace.
          </p>
        </div>

        <div className="flex gap-3">
          <Link
            to="/explore"
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
          >
            Browse Items
          </Link>
          <Link
            to="/list-item"
            className="rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 transition"
          >
            + List an Item
          </Link>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">Active Borrows</span>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <BookOpen className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-bold text-slate-900">
            {loading ? '—' : activeBorrows}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">Active Lend</span>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
              <Package className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-bold text-slate-900">
            {loading ? '—' : activeLends}
          </p>
          {pendingRequests > 0 && (
            <p className="mt-1 text-xs font-semibold text-amber-700">
              {pendingRequests} pending approval
            </p>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">Total Listings</span>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
              <Layers className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-bold text-slate-900">
            {loading ? '—' : listings.length}
          </p>
        </div>
      </div>

      {/* Recent Activity */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">Recent Activity</h2>
          <Link
            to="/my-activity"
            className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-700 hover:underline"
          >
            <span>View All</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <p className="py-8 text-center text-sm text-slate-500">Loading activity...</p>
        ) : recentActivity.length === 0 ? (
          <div className="py-10 text-center">
            <Clock className="mx-auto h-9 w-9 text-slate-300" />
            <p className="mt-2 text-sm font-medium text-slate-700">No borrow activity yet</p>
            <p className="mt-1 text-xs text-slate-500">
              Browse available campus items or list something you&apos;d like to share.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {recentActivity.map((act) => (
              <Link
                key={`${act.id}-${act.roleLabel}`}
                to="/my-activity"
                className="flex items-center justify-between gap-4 py-3.5 hover:bg-slate-50 -mx-2 px-2 rounded-xl transition"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900">
                    {act.itemName}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {act.roleLabel} • {act.startDate} to {act.endDate}
                  </p>
                </div>
                <StatusBadge status={act.status} />
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
