import { Link } from 'react-router-dom';
import {
  BookOpen,
  ArrowRight,
  Wallet,
  Users,
  Leaf,
  Calculator,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LandingPage() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50/70 via-white to-white text-slate-900">
      {/* Top Navbar */}
      <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-700 text-white shadow-sm">
            <BookOpen className="h-5 w-5" />
          </div>
          <span className="text-xl font-bold tracking-tight">
            Share<span className="text-emerald-700">Space</span>
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
          <a href="#home" className="hover:text-emerald-700 transition">
            Home
          </a>
          <Link to={user ? '/explore' : '/login'} className="hover:text-emerald-700 transition">
            Browse
          </Link>
          <a href="#benefits" className="hover:text-emerald-700 transition">
            How It Works
          </a>
        </nav>

        <div className="flex items-center gap-3">
          {user ? (
            <Link
              to="/dashboard"
              className="rounded-xl bg-emerald-700 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-800 transition"
            >
              Go to Dashboard
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
              >
                Log In
              </Link>
              <Link
                to="/register"
                className="rounded-xl bg-emerald-700 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-800 transition"
              >
                Sign Up
              </Link>
            </>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <section
        id="home"
        className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-12 sm:px-6 md:grid-cols-2 md:py-20"
      >
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
            <Sparkles className="h-3.5 w-3.5" />
            Built for College Campuses
          </span>
          <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl leading-tight">
            Share, Lend, Borrow{' '}
            <span className="text-emerald-700">Within Your Campus</span>
          </h1>
          <p className="mt-4 text-lg text-slate-600 leading-relaxed">
            A student-to-student platform to lend and borrow textbooks, scientific
            calculators, drawing kits, and everyday academic essentials from seniors and peers.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link
              to={user ? '/dashboard' : '/register'}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-emerald-800 transition"
            >
              <span>Get Started</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to={user ? '/explore' : '/login'}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
            >
              Browse Items
            </Link>
          </div>
        </div>

        {/* Visual Showcase Card */}
        <div className="relative">
          <div className="rounded-3xl border border-emerald-100 bg-gradient-to-br from-emerald-50 to-teal-50 p-8 shadow-sm">
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-2xl bg-white p-4 shadow-xs border border-slate-100">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                  <BookOpen className="h-6 w-6" />
                </div>
                <p className="mt-3 text-sm font-bold text-slate-900">Senior Textbooks</p>
                <p className="mt-1 text-xs text-slate-500">OS, DBMS, DSA &amp; more</p>
                <span className="mt-3 inline-block rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                  Free to Borrow
                </span>
              </div>

              <div className="rounded-2xl bg-white p-4 shadow-xs border border-slate-100">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                  <Calculator className="h-6 w-6" />
                </div>
                <p className="mt-3 text-sm font-bold text-slate-900">Calculators &amp; Kits</p>
                <p className="mt-1 text-xs text-slate-500">CASIO fx-991ES, lab gear</p>
                <span className="mt-3 inline-block rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                  Free to Share
                </span>
              </div>
            </div>

            <div className="mt-4 rounded-2xl bg-white px-5 py-4 shadow-xs border border-slate-100 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-slate-500">Verified Campus Peers</p>
                <p className="text-sm font-bold text-slate-900">
                  Direct campus handoff • Built-in chat
                </p>
              </div>
              <span className="rounded-full bg-emerald-700 px-3 py-1 text-xs font-semibold text-white">
                Active
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section id="benefits" className="mx-auto max-w-6xl px-4 pb-20 pt-6 sm:px-6">
        <div className="grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <Wallet className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-slate-900">Save Money</h3>
            <p className="mt-1.5 text-sm text-slate-600">
              Access textbooks and exam equipment for a semester or practical week without buying new.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <Users className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-slate-900">Support Peers</h3>
            <p className="mt-1.5 text-sm text-slate-600">
              Lend items sitting unused on your shelf and help juniors in your own department.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <Leaf className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-slate-900">Sustainable</h3>
            <p className="mt-1.5 text-sm text-slate-600">
              Reuse, share, and reduce academic waste across your college community.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
