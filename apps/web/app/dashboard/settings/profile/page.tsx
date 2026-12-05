'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ProtectedRoute } from '@/components/protected-route';
import { UserLayout } from '@/components/layout/user-layout';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api';

export default function ProfileSettingsPage() {
  const { user, accessToken, refreshAuth } = useAuth();
  const [formData, setFormData] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    phone: user?.phone || '',
    country: user?.country || '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!accessToken) return;

    setError('');
    setSuccess('');
    setLoading(true);

    try {
      await api.updateProfile(accessToken, formData);
      await refreshAuth();
      setSuccess('Profile updated successfully!');
    } catch (err: any) {
      setError(err.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ProtectedRoute requireRole="USER">
      <UserLayout>
        <div className="max-w-4xl">
          <h1 className="text-2xl font-bold text-foreground mb-6">Settings</h1>

          {/* Settings Navigation */}
          <div className="bg-card rounded-lg shadow mb-6">
            <div className="border-b border-line">
              <nav className="flex -mb-px">
                <Link
                  href="/dashboard/settings/profile"
                  className="border-b-2 border-blue-500 py-4 px-6 text-sm font-medium text-tone-blue"
                >
                  Profile
                </Link>
                <Link
                  href="/dashboard/settings/security"
                  className="border-b-2 border-transparent py-4 px-6 text-sm font-medium text-muted hover:text-muted hover:border-line"
                >
                  Security
                </Link>
                <Link
                  href="/dashboard/settings/notifications"
                  className="border-b-2 border-transparent py-4 px-6 text-sm font-medium text-muted hover:text-muted hover:border-line"
                >
                  Notifications
                </Link>
              </nav>
            </div>
          </div>

          {/* Profile Form */}
          <div className="bg-card rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold text-foreground mb-4">Profile Information</h2>
            <p className="text-sm text-muted mb-6">
              Update your personal information. Email address cannot be changed.
            </p>

            {error && (
              <div className="bg-tint-red border border-red-200 rounded-lg p-4 mb-6">
                <p className="text-tone-red">{error}</p>
              </div>
            )}

            {success && (
              <div className="bg-tint-green border border-green-200 rounded-lg p-4 mb-6">
                <p className="text-tone-green">{success}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="firstName" className="block text-sm font-medium text-muted mb-2">
                    First Name *
                  </label>
                  <input
                    type="text"
                    id="firstName"
                    name="firstName"
                    required
                    value={formData.firstName}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-line rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label htmlFor="lastName" className="block text-sm font-medium text-muted mb-2">
                    Last Name *
                  </label>
                  <input
                    type="text"
                    id="lastName"
                    name="lastName"
                    required
                    value={formData.lastName}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-line rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-medium text-muted mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  id="email"
                  value={user?.email}
                  disabled
                  className="w-full px-4 py-2 border border-line rounded-lg bg-surface text-muted cursor-not-allowed"
                />
                <p className="text-sm text-muted mt-1">Email cannot be changed</p>
              </div>

              <div>
                <label htmlFor="phone" className="block text-sm font-medium text-muted mb-2">
                  Phone Number
                </label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-line rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label htmlFor="country" className="block text-sm font-medium text-muted mb-2">
                  Country
                </label>
                <input
                  type="text"
                  id="country"
                  name="country"
                  value={formData.country}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-line rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="pt-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>

          {/* Account Information */}
          <div className="mt-6 bg-surface border border-line rounded-lg p-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">Account Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-muted">User ID:</span>
                <span className="ml-2 font-mono text-foreground">{user?.id}</span>
              </div>
              <div>
                <span className="text-muted">Role:</span>
                <span className="ml-2 font-medium text-foreground">{user?.role}</span>
              </div>
              <div>
                <span className="text-muted">Account Status:</span>
                <span className={`ml-2 font-medium ${user?.isActive ? 'text-tone-green' : 'text-tone-red'}`}>
                  {user?.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
              <div>
                <span className="text-muted">Email Verified:</span>
                <span className={`ml-2 font-medium ${user?.isEmailVerified ? 'text-tone-green' : 'text-tone-yellow'}`}>
                  {user?.isEmailVerified ? 'Yes' : 'No'}
                </span>
              </div>
              <div>
                <span className="text-muted">Member Since:</span>
                <span className="ml-2 font-medium text-foreground">
                  {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
                </span>
              </div>
              <div>
                <span className="text-muted">Last Updated:</span>
                <span className="ml-2 font-medium text-foreground">
                  {user?.updatedAt ? new Date(user.updatedAt).toLocaleDateString() : 'N/A'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </UserLayout>
    </ProtectedRoute>
  );
}
