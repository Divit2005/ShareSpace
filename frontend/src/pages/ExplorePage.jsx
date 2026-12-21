import { useEffect, useState } from 'react';
import { Search, SlidersHorizontal, PackageOpen } from 'lucide-react';
import axiosClient from '../api/axiosClient';
import { useAuth } from '../context/AuthContext';
import ItemCard from '../components/common/ItemCard';

const CATEGORIES = [
  { key: 'ALL', label: 'All' },
  { key: 'BOOKS', label: 'Books' },
  { key: 'ELECTRONICS', label: 'Electronics' },
  { key: 'STATIONERY', label: 'Stationery' },
  { key: 'OTHER', label: 'Other' },
];

export default function ExplorePage() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('ALL');
  const [myCollegeOnly, setMyCollegeOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchItems();
    }, 250);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, category, myCollegeOnly]);

  const fetchItems = async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (search.trim()) {
        params.search = search.trim();
      } else if (category !== 'ALL') {
        params.category = category;
      } else if (myCollegeOnly && user?.collegeId) {
        params.collegeId = user.collegeId;
      }

      const res = await axiosClient.get('/items', { params });
      let list = res.data;

      // Apply secondary client-side filters when combining search + category/college
      if (category !== 'ALL') {
        list = list.filter((item) => item.category === category);
      }
      if (myCollegeOnly && user?.collegeId) {
        list = list.filter((item) => item.collegeId === user.collegeId);
      }

      setItems(list);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Explore Campus Items</h1>
        <p className="mt-1 text-sm text-slate-500">
          Search books, calculators, stationery, and more from fellow students.
        </p>
      </div>

      {/* Search & College Toggle */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search for books, calculator, drawing kit..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
          />
        </div>

        <button
          type="button"
          onClick={() => setMyCollegeOnly((prev) => !prev)}
          className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition cursor-pointer ${
            myCollegeOnly
              ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
          }`}
        >
          <SlidersHorizontal className="h-4 w-4" />
          <span>My Campus Only</span>
        </button>
      </div>

      {/* Category Pills */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.key}
            type="button"
            onClick={() => setCategory(cat.key)}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold transition cursor-pointer ${
              category === cat.key
                ? 'bg-emerald-700 text-white shadow-xs'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {/* Grid */}
      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-white"
            />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
          <PackageOpen className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-3 text-base font-semibold text-slate-800">No matching items found</p>
          <p className="mt-1 text-sm text-slate-500">
            Try clearing your search or switching category filters.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <ItemCard key={item.itemId} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}
