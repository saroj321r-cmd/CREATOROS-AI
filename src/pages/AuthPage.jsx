import React, { useState } from 'react';
import { Zap, Mail, Lock, User, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { isSupabaseConfigured } from '../lib/supabase';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';

/**
 * Authentication page for Sign In and Sign Up via Supabase Auth.
 */
export function AuthPage() {
  const { signIn, signUp } = useAuth();
  const [mode, setMode] = useState('signin'); // 'signin' | 'signup'
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');

    if (!email.trim() || !password) {
      setError('Please enter both email and password.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'signup') {
        const data = await signUp({ email: email.trim(), password, fullName: fullName.trim() });
        if (!data.session) {
          setNotice('Account created! Check your email to confirm your address, then sign in.');
          setMode('signin');
        }
      } else {
        await signIn({ email: email.trim(), password });
      }
    } catch (err) {
      setError(err.message || 'Authentication failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-[#09090f] px-4 py-12 text-zinc-100">
      <div
        className="pointer-events-none fixed inset-x-0 top-0 h-96 bg-[radial-gradient(ellipse_55%_45%_at_50%_0%,rgba(99,102,241,0.16),transparent)]"
        aria-hidden="true"
      />

      <div className="relative w-full max-w-md space-y-6 animate-fade-slide-up">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-[0_0_24px_-4px_rgba(99,102,241,0.7)]">
            <Zap className="h-6 w-6 text-white" />
          </div>
          <h1 className="mt-4 font-display text-2xl font-bold tracking-tight text-white">
            CreatorOS <span className="text-indigo-400">AI</span>
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            {mode === 'signin'
              ? 'Sign in to your creator workspace'
              : 'Create your free CreatorOS account'}
          </p>
        </div>

        {!isSupabaseConfigured && (
          <Card className="border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-200">
            <p className="font-semibold text-amber-100">Supabase credentials not detected</p>
            <p className="mt-1 text-amber-200/80">
              Add <code className="rounded bg-black/30 px-1 py-0.5">VITE_SUPABASE_URL</code> and{' '}
              <code className="rounded bg-black/30 px-1 py-0.5">VITE_SUPABASE_ANON_KEY</code> to{' '}
              <code className="rounded bg-black/30 px-1 py-0.5">.env.local</code>, then restart the
              dev server.
            </p>
          </Card>
        )}

        <Card className="p-6 sm:p-7">
          <div className="mb-6 grid grid-cols-2 rounded-xl border border-white/[0.08] bg-white/[0.03] p-1">
            <button
              type="button"
              onClick={() => {
                setMode('signin');
                setError('');
              }}
              className={`rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer ${
                mode === 'signin' ? 'bg-indigo-500 text-white' : 'text-zinc-400 hover:text-white'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setError('');
              }}
              className={`rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer ${
                mode === 'signup' ? 'bg-indigo-500 text-white' : 'text-zinc-400 hover:text-white'
              }`}
            >
              Create Account
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                  Full Name
                </label>
                <div className="flex items-center gap-2 rounded-xl border border-white/[0.1] bg-white/[0.03] px-3 py-2.5 focus-within:border-indigo-500/50">
                  <User className="h-4 w-4 text-zinc-500" />
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Alex Rivera"
                    className="w-full bg-transparent text-sm text-white placeholder:text-zinc-500 focus:outline-none"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-300">Email</label>
              <div className="flex items-center gap-2 rounded-xl border border-white/[0.1] bg-white/[0.03] px-3 py-2.5 focus-within:border-indigo-500/50">
                <Mail className="h-4 w-4 text-zinc-500" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full bg-transparent text-sm text-white placeholder:text-zinc-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-300">Password</label>
              <div className="flex items-center gap-2 rounded-xl border border-white/[0.1] bg-white/[0.03] px-3 py-2.5 focus-within:border-indigo-500/50">
                <Lock className="h-4 w-4 text-zinc-500" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full bg-transparent text-sm text-white placeholder:text-zinc-500 focus:outline-none"
                />
              </div>
            </div>

            {error && (
              <div className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {notice && (
              <div className="flex items-start gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-300">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{notice}</span>
              </div>
            )}

            <Button
              type="submit"
              disabled={submitting || !isSupabaseConfigured}
              className="w-full py-2.5"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {mode === 'signin' ? 'Sign In' : 'Create Account'}
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
