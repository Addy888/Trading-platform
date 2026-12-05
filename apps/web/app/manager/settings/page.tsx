'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AlertCircle, CheckCircle } from 'lucide-react';
import ManagerLayout from '@/components/manager/ManagerLayout';
import { getAuthHeader } from '@/lib/auth-utils';
import { useAuth } from '@/lib/auth-context';

export default function ManagerSettingsPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (!loading && (!user || user.role !== 'MANAGER')) {
      router.push('/login');
      return;
    }
  }, [router, user, loading]);

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (newPassword !== confirmPassword) {
      setError('New passwords do not match');
      return;
    }

    if (newPassword.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }

    setIsLoading(true);

    try {
      const headers = getAuthHeader();
      
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/managers/self/change-password`,
        {
          method: 'POST',
          headers,
          body: JSON.stringify({
            currentPassword,
            newPassword,
            confirmPassword,
          }),
        }
      );

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || 'Failed to change password');
      }

      setSuccess('Password changed successfully!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');

      // Logout user and redirect to login
      setTimeout(() => {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        router.push('/login');
      }, 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to change password');
    } finally {
      setIsLoading(false);
    }
  };

  if (loading || !user) return null;

  return (
    <ManagerLayout>
      <div className="p-6 max-w-2xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-ink mb-2">Settings</h1>
          <p className="text-muted">Manage your account settings and preferences</p>
        </div>

        {/* Profile Section */}
        <div className="bg-card border border-line rounded-lg p-6 mb-6">
          <h2 className="text-xl font-semibold text-ink mb-4">Profile Information</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm text-muted mb-1">Email</label>
              <p className="text-ink font-medium">{user.email}</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-muted mb-1">First Name</label>
                <p className="text-ink font-medium">{user.firstName}</p>
              </div>
              <div>
                <label className="block text-sm text-muted mb-1">Last Name</label>
                <p className="text-ink font-medium">{user.lastName}</p>
              </div>
            </div>
            {user.phone && (
              <div>
                <label className="block text-sm text-muted mb-1">Phone</label>
                <p className="text-ink font-medium">{user.phone}</p>
              </div>
            )}
          </div>
        </div>

        {/* Change Password Section */}
        <div className="bg-card border border-line rounded-lg p-6">
          <h2 className="text-xl font-semibold text-ink mb-4">Change Password</h2>

          {error && (
            <div className="mb-4 p-3 bg-red-500/10 border border-red-500/50 rounded flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-tone-red flex-shrink-0 mt-0.5" />
              <p className="text-sm text-tone-red">{error}</p>
            </div>
          )}

          {success && (
            <div className="mb-4 p-3 bg-green-500/10 border border-green-500/50 rounded flex items-start gap-3">
              <CheckCircle className="w-5 h-5 text-tone-green flex-shrink-0 mt-0.5" />
              <p className="text-sm text-tone-green">{success}</p>
            </div>
          )}

          <form onSubmit={handlePasswordChange} className="space-y-4">
            {/* Current Password */}
            <div>
              <label className="block text-sm font-medium text-muted mb-2">
                Current Password
              </label>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter your current password"
                className="w-full px-4 py-2 bg-raised border border-line rounded-lg text-ink placeholder-muted focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            {/* New Password */}
            <div>
              <label className="block text-sm font-medium text-muted mb-2">
                New Password
              </label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new password"
                className="w-full px-4 py-2 bg-raised border border-line rounded-lg text-ink placeholder-muted focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
              <p className="text-xs text-muted mt-1">
                Password must be at least 8 characters
              </p>
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block text-sm font-medium text-muted mb-2">
                Confirm Password
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm new password"
                className="w-full px-4 py-2 bg-raised border border-line rounded-lg text-ink placeholder-muted focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2 px-4 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-600/50 disabled:cursor-not-allowed text-white font-medium rounded-lg transition"
            >
              {isLoading ? 'Changing Password...' : 'Change Password'}
            </button>
          </form>
        </div>
      </div>
    </ManagerLayout>
  );
}
