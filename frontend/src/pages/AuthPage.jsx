import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BookOpen, Eye, EyeOff, Plus } from 'lucide-react';
import axiosClient from '../api/axiosClient';
import { useAuth } from '../context/AuthContext';

export default function AuthPage({ initialMode = 'login' }) {
  const [mode, setMode] = useState(initialMode);
  const { login } = useAuth();
  const navigate = useNavigate();

  const [colleges, setColleges] = useState([]);
  const [loadingColleges, setLoadingColleges] = useState(false);
  const [showAddCollege, setShowAddCollege] = useState(false);
  const [newCollege, setNewCollege] = useState({ name: '', city: '' });

  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [loginForm, setLoginForm] = useState({
    email: '',
    password: '',
  });

  const [registerForm, setRegisterForm] = useState({
    name: '',
    collegeId: '',
    email: '',
    password: '',
    confirmPassword: '',
    department: '',
    yearOfStudy: '3',
  });

  useEffect(() => {
    setMode(initialMode);
    setError('');
  }, [initialMode]);

  useEffect(() => {
    if (mode === 'register') {
      fetchColleges();
    }
  }, [mode]);

  const fetchColleges = async () => {
    setLoadingColleges(true);
    try {
      const res = await axiosClient.get('/colleges');
      setColleges(res.data);
      if (res.data.length > 0 && !registerForm.collegeId) {
        setRegisterForm((prev) => ({ ...prev, collegeId: String(res.data[0].id) }));
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingColleges(false);
    }
  };

  const handleAddCollege = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await axiosClient.post('/colleges', newCollege);
      setColleges((prev) => [...prev, res.data]);
      setRegisterForm((prev) => ({ ...prev, collegeId: String(res.data.id) }));
      setNewCollege({ name: '', city: '' });
      setShowAddCollege(false);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await axiosClient.post('/auth/login', loginForm);
      login(res.data);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (registerForm.password !== registerForm.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (!registerForm.collegeId) {
      setError('Please select your college (or add one first).');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        name: registerForm.name.trim(),
        collegeId: Number(registerForm.collegeId),
        email: registerForm.email.trim(),
        password: registerForm.password,
        department: registerForm.department.trim(),
        yearOfStudy: Number(registerForm.yearOfStudy),
      };
      const res = await axiosClient.post('/auth/register', payload);
      login(res.data);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-emerald-50 via-white to-teal-50 px-4 py-10">
      <Link to="/" className="mb-6 flex items-center gap-2.5">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-700 text-white shadow-sm">
          <BookOpen className="h-5 w-5" />
        </div>
        <span className="text-2xl font-bold tracking-tight text-slate-900">
          Share<span className="text-emerald-700">Space</span>
        </span>
      </Link>

      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-sm">
        {/* Mode Switch */}
        <div className="mb-6 grid grid-cols-2 rounded-xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
            }}
            className={`rounded-lg py-2 text-sm font-semibold transition cursor-pointer ${
              mode === 'login'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Log In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError('');
            }}
            className={`rounded-lg py-2 text-sm font-semibold transition cursor-pointer ${
              mode === 'register'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Sign Up
          </button>
        </div>

        <div className="mb-5 text-center">
          <h1 className="text-2xl font-bold text-slate-900">
            {mode === 'login' ? 'Welcome back' : 'Create your account'}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {mode === 'login'
              ? 'Log in to continue sharing and borrowing'
              : 'Join your college community on ShareSpace'}
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-700">
            {error}
          </div>
        )}

        {mode === 'login' ? (
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                College Email
              </label>
              <input
                type="email"
                required
                value={loginForm.email}
                onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                placeholder="name@college.edu"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={loginForm.password}
                  onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 pr-10 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute inset-y-0 right-3 flex items-center text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-emerald-700 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60 transition cursor-pointer"
            >
              {submitting ? 'Logging in...' : 'Log In'}
            </button>
          </form>
        ) : (
          <div className="space-y-4">
            <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={registerForm.name}
                  onChange={(e) => setRegisterForm({ ...registerForm, name: e.target.value })}
                  placeholder="Divit Nayak"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                />
              </div>

              <div>
                <div className="mb-1 flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-700">College</label>
                  <button
                    type="button"
                    onClick={() => setShowAddCollege((prev) => !prev)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline cursor-pointer"
                  >
                    <Plus className="h-3 w-3" />
                    {showAddCollege ? 'Cancel' : 'Add College'}
                  </button>
                </div>
                <select
                  required
                  value={registerForm.collegeId}
                  onChange={(e) =>
                    setRegisterForm({ ...registerForm, collegeId: e.target.value })
                  }
                  disabled={loadingColleges}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                >
                  {colleges.length === 0 ? (
                    <option value="">
                      {loadingColleges ? 'Loading colleges...' : 'No colleges found — add one'}
                    </option>
                  ) : (
                    colleges.map((col) => (
                      <option key={col.id} value={col.id}>
                        {col.name} ({col.city})
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Department
                  </label>
                  <input
                    type="text"
                    required
                    value={registerForm.department}
                    onChange={(e) =>
                      setRegisterForm({ ...registerForm, department: e.target.value })
                    }
                    placeholder="IT / CS"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Year of Study
                  </label>
                  <select
                    value={registerForm.yearOfStudy}
                    onChange={(e) =>
                      setRegisterForm({ ...registerForm, yearOfStudy: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                  >
                    <option value="1">1st Year</option>
                    <option value="2">2nd Year</option>
                    <option value="3">3rd Year</option>
                    <option value="4">4th Year</option>
                    <option value="5">5th Year</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  College Email
                </label>
                <input
                  type="email"
                  required
                  value={registerForm.email}
                  onChange={(e) => setRegisterForm({ ...registerForm, email: e.target.value })}
                  placeholder="name@djsce.ac.in"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Password (min 6 chars)
                </label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={registerForm.password}
                  onChange={(e) =>
                    setRegisterForm({ ...registerForm, password: e.target.value })
                  }
                  placeholder="Create password"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Confirm Password
                </label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={registerForm.confirmPassword}
                  onChange={(e) =>
                    setRegisterForm({ ...registerForm, confirmPassword: e.target.value })
                  }
                  placeholder="Confirm password"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-emerald-700 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60 transition cursor-pointer"
              >
                {submitting ? 'Creating account...' : 'Sign Up'}
              </button>
            </form>

            {showAddCollege && (
              <form
                onSubmit={handleAddCollege}
                className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 space-y-3"
              >
                <p className="text-xs font-semibold text-emerald-900">Quick Add College</p>
                <input
                  type="text"
                  required
                  value={newCollege.name}
                  onChange={(e) => setNewCollege({ ...newCollege, name: e.target.value })}
                  placeholder="College name (e.g. DJSCE)"
                  className="w-full rounded-lg border border-emerald-200 bg-white px-3 py-2 text-xs outline-none"
                />
                <input
                  type="text"
                  required
                  value={newCollege.city}
                  onChange={(e) => setNewCollege({ ...newCollege, city: e.target.value })}
                  placeholder="City (e.g. Mumbai)"
                  className="w-full rounded-lg border border-emerald-200 bg-white px-3 py-2 text-xs outline-none"
                />
                <button
                  type="submit"
                  className="w-full rounded-lg bg-emerald-700 py-2 text-xs font-semibold text-white hover:bg-emerald-800 cursor-pointer"
                >
                  Save College
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
