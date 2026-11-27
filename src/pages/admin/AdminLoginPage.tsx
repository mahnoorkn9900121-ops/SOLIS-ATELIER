import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Lock, ShieldCheck } from 'lucide-react';
import { useStore } from '../../context/StoreContext.tsx';
import type { AdminAuthStatus } from '../../types/store.ts';
import { PageMeta } from '../../components/ui/PageMeta.tsx';

export const AdminLoginPage: React.FC = () => {
  const { settings, showToast } = useStore();
  const navigate = useNavigate();

  const [status, setStatus] = useState<AdminAuthStatus | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    fetch('/api/auth/status')
      .then((res) => res.json())
      .then((data: AdminAuthStatus) => {
        if (!active) return;
        setStatus(data);
        if (data.authenticated) {
          navigate('/admin', { replace: true });
        }
      })
      .catch(() => {
        if (active) setError('Unable to reach authentication service.');
      });
    return () => {
      active = false;
    };
  }, [navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (status?.needsSetup && password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const endpoint = status?.needsSetup ? '/api/auth/bootstrap' : '/api/auth/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Authentication failed.');
      }
      showToast(status?.needsSetup ? 'Admin account created and signed in.' : 'Signed in to Admin Console.');
      navigate('/admin', { replace: true });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F7F4] dark:bg-[#141413] text-[#141413] dark:text-[#F8F7F4] flex flex-col justify-center px-4 py-12">
      <PageMeta
        title={`Admin Sign In — ${settings.storeName}`}
        description="Protected store administration login."
        noIndex
      />

      <div className="w-full max-w-md mx-auto">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs text-[#6B6A66] dark:text-neutral-400 hover:text-[#141413] dark:hover:text-white mb-6"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to {settings.storeName}
        </Link>

        <div className="rounded-2xl border border-black/10 dark:border-white/10 bg-white dark:bg-neutral-900 p-8 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-[#ECEAE4] dark:bg-neutral-800 flex items-center justify-center">
              {status?.needsSetup ? (
                <ShieldCheck className="w-5 h-5 text-[#9A6B38]" />
              ) : (
                <Lock className="w-5 h-5 text-[#9A6B38]" />
              )}
            </div>
            <div>
              <h1 className="font-display text-2xl font-semibold leading-tight">
                {status?.needsSetup ? 'Initial Admin Setup' : 'Admin Console Sign In'}
              </h1>
              <p className="text-xs text-[#6B6A66] dark:text-neutral-400">
                {status?.needsSetup
                  ? 'Create your store administrator credentials'
                  : 'Authorized store personnel only'}
              </p>
            </div>
          </div>

          {status === null ? (
            <div className="py-8 text-center text-sm text-[#6B6A66]">Checking session...</div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {status.needsSetup && (
                <p className="text-xs leading-relaxed p-3 rounded-lg bg-[#ECEAE4]/70 dark:bg-neutral-800 text-[#4A4945] dark:text-neutral-300">
                  No environment admin credentials are set yet. Claim your one-time administrator account below (or set <code className="font-mono">ADMIN_EMAIL</code> &amp; <code className="font-mono">ADMIN_PASSWORD</code> in Secrets).
                </p>
              )}

              {error && (
                <div className="p-3 rounded-lg border border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-300 text-xs">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-xs font-medium mb-1.5">Email Address</label>
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@domain.com"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-black/15 dark:border-white/15 bg-transparent text-sm focus:outline-none focus:border-[#9A6B38]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1.5">Password</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  autoComplete={status.needsSetup ? 'new-password' : 'current-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-black/15 dark:border-white/15 bg-transparent text-sm focus:outline-none focus:border-[#9A6B38]"
                />
              </div>

              {status.needsSetup && (
                <div>
                  <label className="block text-xs font-medium mb-1.5">Confirm Password</label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-black/15 dark:border-white/15 bg-transparent text-sm focus:outline-none focus:border-[#9A6B38]"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-lg bg-[#141413] dark:bg-[#F8F7F4] text-[#F8F7F4] dark:text-[#141413] text-sm font-medium hover:bg-[#9A6B38] dark:hover:bg-[#C69760] transition-colors disabled:opacity-50"
              >
                {submitting
                  ? 'Verifying...'
                  : status.needsSetup
                  ? 'Create Admin Account'
                  : 'Sign In'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
