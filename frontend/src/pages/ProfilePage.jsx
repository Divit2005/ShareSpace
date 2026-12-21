import { useEffect, useState } from 'react';
import { Mail, Building2, GraduationCap, Pencil, Check, X } from 'lucide-react';
import axiosClient from '../api/axiosClient';
import { useAuth } from '../context/AuthContext';
import ItemCard from '../components/common/ItemCard';

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const [profile, setProfile] = useState(user);
  const [listings, setListings] = useState([]);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    name: user?.name || '',
    department: user?.department || '',
    yearOfStudy: String(user?.yearOfStudy || 1),
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const fetchProfileData = async () => {
      try {
        const [userRes, itemsRes] = await Promise.all([
          axiosClient.get(`/users/${user.userId}`),
          axiosClient.get(`/items/owner/${user.userId}`),
        ]);
        setProfile(userRes.data);
        setForm({
          name: userRes.data.name,
          department: userRes.data.department,
          yearOfStudy: String(userRes.data.yearOfStudy),
        });
        setListings(itemsRes.data);
      } catch (err) {
        setError(err.message);
      }
    };
    fetchProfileData();
  }, [user.userId]);

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);
    try {
      const res = await axiosClient.put(`/users/${user.userId}`, null, {
        params: {
          name: form.name.trim(),
          department: form.department.trim(),
          yearOfStudy: Number(form.yearOfStudy),
        },
      });
      setProfile(res.data);
      updateUser(res.data);
      setEditing(false);
      setSuccess('Profile updated successfully.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const initials = (profile?.name || 'S')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Profile</h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage your student details and view your shared listings.
          </p>
        </div>

        {!editing && (
          <button
            type="button"
            onClick={() => {
              setEditing(true);
              setSuccess('');
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <Pencil className="h-4 w-4" />
            Edit Profile
          </button>
        )}
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {success}
        </div>
      )}

      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-2xl font-bold text-emerald-800">
            {initials}
          </div>

          <div className="flex-1">
            <h2 className="text-2xl font-bold text-slate-900">{profile?.name}</h2>
            <p className="mt-1 text-sm text-slate-500">
              Year {profile?.yearOfStudy}, {profile?.department} • {profile?.collegeName}
            </p>
          </div>
        </div>

        {editing ? (
          <form onSubmit={handleSave} className="mt-6 grid gap-4 border-t border-slate-100 pt-6 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Full Name
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Department
              </label>
              <input
                type="text"
                required
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Year of Study
              </label>
              <select
                value={form.yearOfStudy}
                onChange={(e) => setForm({ ...form, yearOfStudy: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600"
              >
                <option value="1">1st Year</option>
                <option value="2">2nd Year</option>
                <option value="3">3rd Year</option>
                <option value="4">4th Year</option>
                <option value="5">5th Year</option>
              </select>
            </div>

            <div className="flex gap-3 sm:col-span-3 pt-2">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60 cursor-pointer"
              >
                <Check className="h-4 w-4" />
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <X className="h-4 w-4" />
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <div className="mt-6 grid gap-4 border-t border-slate-100 pt-6 sm:grid-cols-3">
            <div className="flex items-center gap-3 rounded-2xl bg-slate-50 p-4">
              <Mail className="h-5 w-5 text-emerald-700" />
              <div className="min-w-0">
                <p className="text-xs text-slate-500">College Email</p>
                <p className="truncate text-sm font-semibold text-slate-900">
                  {profile?.email}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-2xl bg-slate-50 p-4">
              <Building2 className="h-5 w-5 text-emerald-700" />
              <div className="min-w-0">
                <p className="text-xs text-slate-500">Campus</p>
                <p className="truncate text-sm font-semibold text-slate-900">
                  {profile?.collegeName}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-2xl bg-slate-50 p-4">
              <GraduationCap className="h-5 w-5 text-emerald-700" />
              <div className="min-w-0">
                <p className="text-xs text-slate-500">Academic Info</p>
                <p className="truncate text-sm font-semibold text-slate-900">
                  {profile?.department} • Year {profile?.yearOfStudy}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* User's Listings */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900">
          My Listings ({listings.length})
        </h2>
        {listings.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-10 text-center text-sm text-slate-500">
            You haven&apos;t listed any items yet.
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {listings.map((item) => (
              <ItemCard key={item.itemId} item={item} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
