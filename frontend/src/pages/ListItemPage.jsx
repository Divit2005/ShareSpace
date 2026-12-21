import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ImagePlus, CheckCircle2, X } from 'lucide-react';
import axiosClient from '../api/axiosClient';
import { useAuth } from '../context/AuthContext';

const CATEGORIES = [
  { value: 'BOOKS', label: 'Books' },
  { value: 'ELECTRONICS', label: 'Electronics' },
  { value: 'STATIONERY', label: 'Stationery' },
  { value: 'OTHER', label: 'Other' },
];

export default function ListItemPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [form, setForm] = useState({
    itemName: '',
    category: 'BOOKS',
    lendingType: 'FREE',
    price: '',
  });

  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!selectedFile) {
      setPreviewUrl('');
      return;
    }
    const objectUrl = URL.createObjectURL(selectedFile);
    setPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [selectedFile]);

  const handleFileSelect = (file) => {
    if (!file) return;
    setError('');
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Only JPG, PNG, and WEBP images are allowed.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Image must be smaller than 5 MB.');
      return;
    }
    setSelectedFile(file);
  };

  const handleClearFile = (e) => {
    e.stopPropagation();
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    handleFileSelect(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.lendingType === 'PAID' && (!form.price || Number(form.price) <= 0)) {
      setError('Please enter a weekly lending fee greater than ₹0.');
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('itemName', form.itemName.trim());
      formData.append('ownerId', String(user.userId));
      formData.append('category', form.category);
      formData.append('lendingType', form.lendingType);
      formData.append(
        'price',
        form.lendingType === 'PAID' ? String(Number(form.price)) : '0'
      );
      formData.append('status', 'AVAILABLE');

      if (selectedFile) {
        formData.append('image', selectedFile);
      }

      const res = await axiosClient.post('/items', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      navigate(`/items/${res.data.itemId}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">List an Item</h1>
        <p className="mt-1 text-sm text-slate-500">
          Add a book, calculator, or kit you want to lend or share with peers.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="grid gap-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs md:grid-cols-5 md:p-8"
      >
        {/* Clickable Gallery / File Picker Box */}
        <div className="md:col-span-2 space-y-2">
          <label className="block text-xs font-semibold text-slate-700">
            Item Photo (optional)
          </label>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => handleFileSelect(e.target.files?.[0])}
            className="hidden"
          />

          <div
            role="button"
            tabIndex={0}
            onClick={() => fileInputRef.current?.click()}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`group relative flex aspect-square w-full cursor-pointer items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed transition ${
              isDragging
                ? 'border-emerald-600 bg-emerald-50'
                : 'border-slate-300 bg-slate-50 hover:border-emerald-500 hover:bg-emerald-50/40'
            }`}
          >
            {previewUrl ? (
              <>
                <img
                  src={previewUrl}
                  alt="Selected item"
                  className="h-full w-full object-cover"
                />
                <button
                  type="button"
                  onClick={handleClearFile}
                  title="Remove photo"
                  className="absolute top-2.5 right-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-slate-900/75 text-white hover:bg-rose-600 transition cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
                <div className="absolute inset-x-0 bottom-0 bg-slate-900/60 py-1.5 text-center text-[11px] font-medium text-white opacity-0 group-hover:opacity-100 transition">
                  Click to change photo
                </div>
              </>
            ) : (
              <div className="px-4 text-center text-slate-500">
                <ImagePlus className="mx-auto h-10 w-10 text-slate-400 group-hover:text-emerald-600 transition" />
                <p className="mt-2.5 text-xs font-semibold text-slate-700">
                  Click to choose a photo
                </p>
                <p className="mt-1 text-[11px] text-slate-400">
                  or drag &amp; drop from your device
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Form Fields */}
        <div className="md:col-span-3 space-y-5">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Item Title *
            </label>
            <input
              type="text"
              required
              value={form.itemName}
              onChange={(e) => setForm({ ...form, itemName: e.target.value })}
              placeholder="e.g. CASIO fx-991ES Plus Calculator"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Category *
            </label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold text-slate-700">
              Lending Fee *
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setForm({ ...form, lendingType: 'FREE', price: '' })}
                className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 text-sm font-semibold transition cursor-pointer ${
                  form.lendingType === 'FREE'
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {form.lendingType === 'FREE' && <CheckCircle2 className="h-4 w-4" />}
                Free
              </button>

              <button
                type="button"
                onClick={() => setForm({ ...form, lendingType: 'PAID' })}
                className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 text-sm font-semibold transition cursor-pointer ${
                  form.lendingType === 'PAID'
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {form.lendingType === 'PAID' && <CheckCircle2 className="h-4 w-4" />}
                Paid (₹ / week)
              </button>
            </div>

            {form.lendingType === 'PAID' && (
              <div className="mt-3">
                <label className="mb-1 block text-xs font-medium text-slate-600">
                  Weekly Fee (₹)
                </label>
                <input
                  type="number"
                  min="1"
                  step="1"
                  required
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  placeholder="e.g. 50"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                />
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-emerald-700 py-3 text-sm font-semibold text-white shadow-sm hover:bg-emerald-800 disabled:opacity-60 transition cursor-pointer"
          >
            {submitting ? 'Publishing...' : 'List Item'}
          </button>
        </div>
      </form>
    </div>
  );
}
