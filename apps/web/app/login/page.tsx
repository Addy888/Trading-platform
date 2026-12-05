'use client';

import { ThemeToggle } from '@/components/theme-toggle';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { ApiError, api } from '@/lib/api';

export default function LoginPage() {
  const router = useRouter();
  const { login: contextLogin, user } = useAuth();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Use unified login that handles USER, ADMIN, and MANAGER
      const response = await api.unifiedLogin(formData.email, formData.password);
      
      // Store tokens
      localStorage.setItem('accessToken', response.accessToken);
      localStorage.setItem('refreshToken', response.refreshToken);
      
      // Update auth context
      await contextLogin(formData.email, formData.password);
      
      // Redirect based on role (using the response user object, not trusting frontend)
      const userRole = response.user.role;
      
      if (userRole === 'ADMIN') {
        router.push('/admin');
      } else if (userRole === 'MANAGER') {
        router.push('/manager/dashboard');
      } else if (userRole === 'USER') {
        router.push('/dashboard');
      } else {
        // Fallback - shouldn't reach here
        setError('Unknown user role');
        return;
      }
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Login failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-background to-surface py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      <div className="absolute right-4 top-4 z-10"><ThemeToggle /></div>
      {/* Ambient background */}
      <div className="absolute inset-0">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/5 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyan-500/5 rounded-full blur-[120px]"></div>
      </div>

      <div className="max-w-md w-full space-y-8 relative z-10">
        {/* Logo */}
        <div className="flex justify-center">
          <Link href="/" className="flex items-center space-x-2">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-700 to-blue-800 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-xl">A</span>
            </div>
            <span className="text-white font-bold text-xl">Assets Funded</span>
          </Link>
        </div>

        <div className="glass-effect rounded-2xl p-8 space-y-6">
          <div>
            <h2 className="text-2xl font-bold text-ink text-center">
              Sign in to your account
            </h2>
            <p className="mt-3 text-center text-sm text-muted">
              Don't have an account?{' '}
              <Link href="/register" className="font-medium text-link hover:text-link transition-colors">
                Register here
              </Link>
            </p>
          </div>

          <form className="space-y-6" onSubmit={handleSubmit}>
            {error && (
              <div className="rounded-lg bg-red-500/10 border border-red-500/30 p-4">
                <div className="text-sm text-tone-red">{error}</div>
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-muted mb-2">
                  Email address
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-input border border-line text-ink rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00A3FF] focus:border-transparent placeholder-muted transition-all"
                  placeholder="your@email.com"
                />
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-medium text-muted mb-2">
                  Password
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={formData.password}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-input border border-line text-ink rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00A3FF] focus:border-transparent placeholder-muted transition-all"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 bg-gradient-to-r from-blue-700 to-blue-800 text-white rounded-lg text-sm font-semibold hover:shadow-lg hover:shadow-[#00A3FF]/30 focus:outline-none focus:ring-2 focus:ring-[#00A3FF] focus:ring-offset-2 focus:ring-offset-background disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                {loading ? 'Signing in...' : 'Sign in'}
              </button>
            </div>
          </form>

          <div className="text-center">
            <Link href="/" className="text-sm text-muted hover:text-link transition-colors">
              ← Back to home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
